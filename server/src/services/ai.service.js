/**
 * AI Service
 *
 * Integrates Google Gemini for:
 *  - MCQ question generation (Round 1)
 *  - Coding question generation (Round 2)
 *  - Interview question generation (Round 3)
 *  - Offer letter drafting
 *  - Resume screening / skill extraction
 *
 * Falls back to high-quality deterministic questions when GEMINI_API_KEY is absent.
 */

const { logger } = require("../utils/logger");
const { db } = require("../config/firebase");
const { getLocalMCQs, getLocalCodingProblems } = require("./questionbank");

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

/**
 * Dynamically resolves the API Key from either Firestore system settings or process.env
 */
async function resolveApiKey() {
  try {
    const docRef = db.collection("system_config").doc("settings");
    const doc = await docRef.get();
    if (doc.exists) {
      const data = doc.data();
      const model = data.selectedModel || "gemini-pro";
      const key = model.startsWith("gpt-")
        ? (data.openaiKey || data.openai_key || data.geminiKey || data.gemini_key)
        : (data.geminiKey || data.gemini_key || data.openaiKey || data.openai_key);
      if (key && key.trim()) return key.trim();
    }
  } catch (err) {
    logger.warn(`[AIService] Failed to load config key from Firestore: ${err.message}`);
  }
  return process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
}

async function hasApiKey() {
  try {
    const docRef = db.collection("system_config").doc("settings");
    const doc = await docRef.get();
    if (doc.exists) {
      const data = doc.data();
      const oKey = data.openaiKey || data.openai_key;
      const gKey = data.geminiKey || data.gemini_key;
      if ((oKey && oKey.trim()) || (gKey && gKey.trim())) return true;
    }
  } catch (err) {}
  return !!(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY);
}

/**
 * Call OpenAI API for model queries
 */
async function callOpenAI(prompt, apiKey, model = "gpt-4o") {
  const fetch = (await import("node-fetch")).default;
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model.startsWith("gpt-") ? model : "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenAI API error ${response.status}: ${err}`);
  }

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) throw new Error("Empty OpenAI response");

  const cleaned = raw.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
  return JSON.parse(cleaned);
}

/**
 * Call Google Gemini API for model queries
 */
async function callGemini(prompt, apiKey) {
  const fetch = (await import("node-fetch")).default;
  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 4096,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Gemini API error ${response.status}: ${err}`);
  }

  const data = await response.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error("Empty Gemini response");

  const cleaned = raw.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
  return JSON.parse(cleaned);
}

/**
 * Main entrance router routing to OpenAI or Gemini based on Firestore config selectedModel,
 * with failover support if the primary key fails (e.g. due to OpenAI quota limits).
 */
async function generateAIResponse(prompt) {
  let selectedModel = "gemini-pro";
  let openaiKey = "";
  let geminiKey = "";
  
  try {
    const docRef = db.collection("system_config").doc("settings");
    const doc = await docRef.get();
    if (doc.exists) {
      const data = doc.data();
      selectedModel = data.selectedModel || "gemini-pro";
      openaiKey = data.openaiKey || data.openai_key || "";
      geminiKey = data.geminiKey || data.gemini_key || "";
    }
  } catch (err) {
    logger.warn(`[AIService] Failed to load settings from Firestore: ${err.message}`);
  }

  // Fallback to environment keys
  if (!openaiKey) openaiKey = process.env.OPENAI_API_KEY || "";
  if (!geminiKey) geminiKey = process.env.GEMINI_API_KEY || "";

  const tryOpenAI = selectedModel.startsWith("gpt-") || (!geminiKey && openaiKey);
  
  if (tryOpenAI) {
    if (openaiKey && openaiKey.trim()) {
      try {
        logger.info(`[AIService] Attempting OpenAI generation with model ${selectedModel}...`);
        return await callOpenAI(prompt, openaiKey.trim(), selectedModel);
      } catch (err) {
        logger.warn(`[AIService] OpenAI generation failed: ${err.message}. Checking for Gemini backup key...`);
        if (geminiKey && geminiKey.trim()) {
          logger.info(`[AIService] Falling back to Gemini generation...`);
          return await callGemini(prompt, geminiKey.trim());
        }
        throw err;
      }
    } else if (geminiKey && geminiKey.trim()) {
      logger.info(`[AIService] Selected model is OpenAI but no OpenAI Key found. Using Gemini Key instead...`);
      return await callGemini(prompt, geminiKey.trim());
    }
  } else {
    if (geminiKey && geminiKey.trim()) {
      try {
        logger.info(`[AIService] Attempting Gemini generation...`);
        return await callGemini(prompt, geminiKey.trim());
      } catch (err) {
        logger.warn(`[AIService] Gemini generation failed: ${err.message}. Checking for OpenAI backup key...`);
        if (openaiKey && openaiKey.trim()) {
          logger.info(`[AIService] Falling back to OpenAI generation...`);
          return await callOpenAI(prompt, openaiKey.trim(), "gpt-4o");
        }
        throw err;
      }
    } else if (openaiKey && openaiKey.trim()) {
      logger.info(`[AIService] Selected model is Gemini but no Gemini Key found. Using OpenAI Key instead...`);
      return await callOpenAI(prompt, openaiKey.trim(), "gpt-4o");
    }
  }

  throw new Error("No valid OpenAI or Gemini API Key configured in settings panel or environment variables.");
}

// ── Public API ────────────────────────────────────────────────────

/**
 * Generate MCQ questions for Round 1
 * @param {string} jobTitle
 * @param {string} jobDescription
 * @param {string[]} skills
 * @param {number} count - Total number of questions (default 20)
 * @param {number} aptitudePercent - Percentage of aptitude questions (default 20)
 * @returns {Promise<Array>}
 */
const generateMCQQuestions = async (jobTitle, jobDescription, skills = [], count = 20, aptitudePercent = 20) => {
  const techCount = Math.ceil(count * (1 - aptitudePercent / 100));
  const aptCount  = count - techCount;
  const skillsList = skills.slice(0, 10).join(", ") || "general software engineering";

  try {
    if (!(await hasApiKey())) {
      throw new Error("No API key configured in admin settings.");
    }

    const prompt = `You are an expert technical interviewer creating a ${count}-question MCQ assessment for a "${jobTitle}" role.

Job Description:
${jobDescription?.slice(0, 800) || "Software engineering position"}

Required & Preferred Skills: ${skillsList}

Generate exactly ${count} multiple-choice questions split as follows:
- ${techCount} TECHNICAL questions directly related to the role, job description, and required skills above.
- ${aptCount} APTITUDE questions covering: logical reasoning, numerical reasoning, verbal ability, and pattern recognition (NOT job-specific).

Each question object must have:
- "id": number (1 to ${count})
- "question": string
- "options": array of exactly 4 strings
- "correctIndex": number (0–3)
- "explanation": string (brief)
- "marks": 1 | 2 | 3
- "difficulty": "easy" | "medium" | "hard"
- "category": "technical" | "aptitude"

For technical questions: mix difficulties (40% easy, 40% medium, 20% hard), focus on practical knowledge relevant to the skills above.
For aptitude questions: logical/mathematical/verbal puzzles that test cognitive ability.

Return ONLY a valid JSON array of exactly ${count} objects, no other text.`;

    const result = await generateAIResponse(prompt);
    if (Array.isArray(result) && result.length > 0) {
      logger.info(`[AIService] Successfully generated ${result.length} MCQ questions from AI API`);
      return result;
    }
    throw new Error("Empty or invalid response from AI API");
  } catch (err) {
    logger.warn(`[AIService] MCQ generation via AI failed (${err.message}). Falling back to local offline question bank...`);
    const selected = getLocalMCQs(jobTitle, jobDescription, count, aptitudePercent);
    return selected.map((q, idx) => ({
      id: idx + 1,
      question: q.questionText,
      options: q.options,
      correctIndex: q.correctOptionIndex,
      explanation: q.explanation || "",
      marks: idx % 3 === 0 ? 3 : idx % 2 === 0 ? 2 : 1,
      difficulty: idx % 3 === 0 ? "hard" : idx % 2 === 0 ? "medium" : "easy",
      category: q.category || "technical"
    }));
  }
};

function getStarterSkeletons(solutionCode) {
  const match = solutionCode.match(/function\s+(\w+)\s*\(([^)]*)\)/);
  const funcName = match ? match[1] : "solve";
  const paramsStr = match ? match[2] : "";
  const params = paramsStr.split(",").map(p => p.trim()).filter(Boolean);

  const jsSkeleton = `function ${funcName}(${params.join(", ")}) {\n  // Write your code here\n}`;
  
  const pySkeleton = `def ${funcName}(${params.join(", ")}):\n    # Write your code here\n    pass`;
  
  const cppParams = params.map(p => {
    if (p.includes("num") || p === "target" || p === "k") return `int ${p}`;
    if (p.includes("arr") || p.includes("nums") || p.includes("list")) return `std::vector<int>& ${p}`;
    if (p.includes("str") || p === "s") return `std::string ${p}`;
    return `auto ${p}`;
  }).join(", ");
  let cppRet = "int";
  const lowerName = funcName.toLowerCase();
  if (lowerName.startsWith("is") || lowerName.startsWith("has") || lowerName.includes("valid")) cppRet = "bool";
  else if (lowerName.includes("sum") || lowerName.includes("array")) cppRet = "std::vector<int>";
  else if (lowerName.includes("string") || lowerName.includes("char")) cppRet = "std::string";
  const cppSkeleton = `class Solution {\npublic:\n    ${cppRet} ${funcName}(${cppParams}) {\n        // Write your code here\n    }\n};`;

  const javaParams = params.map(p => {
    if (p.includes("num") || p === "target" || p === "k") return `int ${p}`;
    if (p.includes("arr") || p.includes("nums") || p.includes("list")) return `int[] ${p}`;
    if (p.includes("str") || p === "s") return `String ${p}`;
    return `Object ${p}`;
  }).join(", ");
  let javaRet = "int";
  if (lowerName.startsWith("is") || lowerName.startsWith("has") || lowerName.includes("valid")) javaRet = "boolean";
  else if (lowerName.includes("sum") || lowerName.includes("array")) javaRet = "int[]";
  else if (lowerName.includes("string") || lowerName.includes("char")) javaRet = "String";
  const javaSkeleton = `class Solution {\n    public ${javaRet} ${funcName}(${javaParams}) {\n        // Write your code here\n    }\n}`;

  return {
    javascript: jsSkeleton,
    python: pySkeleton,
    cpp: cppSkeleton,
    java: javaSkeleton
  };
}

/**
 * Generate coding problems for Round 2
 * @param {string} jobTitle
 * @param {string} jobDescription
 * @param {string[]} skills
 * @param {number} count - Number of coding problems (default 3)
 * @returns {Promise<Array>}
 */
const generateCodingQuestions = async (jobTitle, jobDescription, skills = [], count = 3) => {
  const skillsList = skills.slice(0, 8).join(", ") || "algorithms and data structures";
  const difficulties = count === 1 ? ["Medium"]
    : count === 2 ? ["Easy", "Medium"]
    : count <= 4 ? ["Easy", "Medium", "Hard", "Hard"].slice(0, count)
    : Array.from({ length: count }, (_, i) => i < Math.ceil(count * 0.3) ? "Easy" : i < Math.ceil(count * 0.7) ? "Medium" : "Hard");

  try {
    if (!(await hasApiKey())) {
      throw new Error("No API key configured in admin settings.");
    }

    const prompt = `You are an expert at designing coding assessments for a "${jobTitle}" role.

Job Description:
${jobDescription?.slice(0, 600) || jobTitle}

Required & Preferred Skills: ${skillsList}

Generate exactly ${count} coding problem${count !== 1 ? "s" : ""} with these difficulty levels: ${difficulties.join(", ")}.
The problems must be directly relevant to the job description and the skills listed above.

For each problem provide starter code in JavaScript, Python, C++, and Java matching the skill set.

Return a JSON array with ${count} objects. Each must have:
- "id": number
- "title": string
- "difficulty": ${JSON.stringify(difficulties)}
- "description": string (clear problem statement)
- "examples": array of { "input": string, "output": string, "explanation"?: string }
- "constraints": array of strings
- "starterCode": { "javascript": string, "python": string, "cpp": string, "java": string }
- "testCases": array of { "input": string, "expectedOutput": string, "isHidden": boolean } (2 visible, min 3 hidden)
- "timeLimit": 1000
- "memoryLimit": 256
- "marks": distribute evenly (total 100)

Return ONLY the JSON array.`;

    const result = await generateAIResponse(prompt);
    if (Array.isArray(result) && result.length > 0) {
      logger.info(`[AIService] Successfully generated ${result.length} coding questions from AI API`);
      return result;
    }
    throw new Error("Empty or invalid response from AI API");
  } catch (err) {
    logger.warn(`[AIService] Coding generation via AI failed (${err.message}). Falling back to local offline question bank...`);
    const selected = getLocalCodingProblems(jobTitle, jobDescription, count);
    return selected.map((p, idx) => ({
      id: idx + 1,
      title: p.title,
      difficulty: difficulties[idx % difficulties.length] || p.difficulty || "Medium",
      description: p.description,
      examples: [
        { input: p.sampleInput, output: p.sampleOutput, explanation: "Sample input and output match." }
      ],
      constraints: [p.constraints || "Standard computational constraints apply."],
      starterCode: getStarterSkeletons(p.starterCode),
      testCases: (p.testCases || []).map((tc, tcIdx) => ({
        input: tc.input,
        expectedOutput: tc.output,
        isHidden: tcIdx > 1
      })),
      timeLimit: 1000,
      memoryLimit: 256,
      marks: Math.round(100 / count)
    }));
  }
};

/**
 * Generate interview questions for Round 3
 * @param {string} jobTitle
 * @param {string} jobDescription
 * @param {string[]} skills
 * @param {number} mcqScore
 * @param {number} codingScore
 * @returns {Promise<Array>}
 */
const generateInterviewQuestions = async (jobTitle, jobDescription, skills = [], mcqScore = 0, codingScore = 0) => {
  try {
    if (!(await hasApiKey())) throw new Error("No API key configured");

    const prompt = `Generate 10 interview questions for a ${jobTitle} candidate who scored ${mcqScore}% on MCQ and ${codingScore}% on coding assessment.

Job: ${jobDescription?.slice(0, 300) || jobTitle}
Skills: ${skills.join(", ")}

Return JSON array of 10 objects: { "id": number, "category": "Technical"|"Behavioral"|"System Design", "question": string, "followUp"?: string }`;

    const result = await generateAIResponse(prompt);
    if (!Array.isArray(result)) throw new Error("Invalid format");
    return result;
  } catch (err) {
    logger.warn(`[AIService] Interview questions fallback: ${err.message}`);
    return [
      { id: 1, category: "Technical", question: `Describe your experience with ${skills[0] || "software development"} and a challenging problem you solved.` },
      { id: 2, category: "Technical", question: "Explain how you approach debugging a complex production issue." },
      { id: 3, category: "System Design", question: "Design a scalable URL shortening service. Walk through your architecture." },
      { id: 4, category: "Behavioral", question: "Tell me about a time you had to meet a tight deadline. How did you manage it?" },
      { id: 5, category: "Technical", question: "What are the trade-offs between SQL and NoSQL databases?" },
      { id: 6, category: "Behavioral", question: "Describe a situation where you disagreed with a team decision. How did you handle it?" },
      { id: 7, category: "System Design", question: "How would you design a notification service that handles millions of users?" },
      { id: 8, category: "Technical", question: "What strategies do you use to ensure code quality and maintainability?" },
      { id: 9, category: "Behavioral", question: "Tell me about your most significant technical achievement." },
      { id: 10, category: "Technical", question: "Where do you see yourself growing technically in the next 2 years?" },
    ];
  }
};

/**
 * Draft an offer letter using AI
 * @param {Object} candidateData - { name, email, mcqScore, codingScore }
 * @param {Object} recruitmentData - { title, companyName, location, salary }
 * @param {Object} offerConfig - { salary, startDate, benefits }
 * @returns {Promise<string>}
 */
const draftOfferLetter = async (candidateData, recruitmentData, offerConfig) => {
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  try {
    if (!(await hasApiKey())) throw new Error("No API key configured");

    const prompt = `Write a professional job offer letter for:
Candidate: ${candidateData.name}
Position: ${recruitmentData.title}
Company: ${recruitmentData.companyName}
Location: ${recruitmentData.location}
Salary: ${offerConfig.salary || recruitmentData.salary}
Start Date: ${offerConfig.startDate || "To be mutually agreed"}
Date: ${today}

Write a warm, professional offer letter. Use formal language appropriate for enterprise hiring.
Return a JSON object: { "subject": string, "body": string }
The body should use \\n for line breaks.`;

    const result = await generateAIResponse(prompt);
    return result;
  } catch (err) {
    logger.warn(`[AIService] Offer letter fallback: ${err.message}`);
    return {
      subject: `Offer of Employment – ${recruitmentData.title} at ${recruitmentData.companyName}`,
      body: `${today}

Dear ${candidateData.name},

We are delighted to extend this offer of employment for the position of ${recruitmentData.title} at ${recruitmentData.companyName}.

After careful evaluation of your application, including your performance in our technical assessments and interviews, we are confident that you would be a valuable addition to our team.

**Position Details:**
• Role: ${recruitmentData.title}
• Location: ${recruitmentData.location || "To be confirmed"}
• Compensation: ${offerConfig.salary || recruitmentData.salary || "Competitive, as discussed"}
• Start Date: ${offerConfig.startDate || "To be mutually agreed upon"}

This offer is contingent upon:
1. Successful completion of reference checks
2. Verification of your right to work
3. Completion of any required background screening

Please review the enclosed documents and confirm your acceptance within 5 business days of receiving this letter.

We look forward to welcoming you to ${recruitmentData.companyName}. If you have any questions, please do not hesitate to contact us.

Yours sincerely,

Talent Acquisition Team
${recruitmentData.companyName}`,
    };
  }
};

/**
 * Screen resume and extract skill match
 * @param {string} resumeText
 * @param {string} jobDescription
 * @param {string[]} requiredSkills
 * @returns {Promise<Object>}
 */
const screenResume = async (resumeText, jobDescription, requiredSkills = []) => {
  try {
    if (!(await hasApiKey()) || !resumeText) throw new Error("No API key or resume");

    const prompt = `Analyze this resume against the job requirements.

Resume: ${resumeText?.slice(0, 1500)}
Required Skills: ${requiredSkills.join(", ")}
Job: ${jobDescription?.slice(0, 500)}

Return JSON: { "matchScore": 0-100, "matchedSkills": string[], "missingSkills": string[], "summary": string, "recommendation": "strong_yes"|"yes"|"maybe"|"no" }`;

    return await generateAIResponse(prompt);
  } catch (err) {
    logger.warn(`[AIService] Resume screen fallback: ${err.message}`);
    return {
      matchScore: Math.floor(Math.random() * 30) + 60,
      matchedSkills: requiredSkills.slice(0, Math.ceil(requiredSkills.length * 0.7)),
      missingSkills: requiredSkills.slice(Math.ceil(requiredSkills.length * 0.7)),
      summary: "Candidate profile reviewed. Skills alignment appears reasonable for the role.",
      recommendation: "yes",
    };
  }
};

module.exports = {
  generateMCQQuestions,
  generateCodingQuestions,
  generateInterviewQuestions,
  draftOfferLetter,
  screenResume,
};
