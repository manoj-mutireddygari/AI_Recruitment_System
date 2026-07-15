/**
 * CodingChallenges – Professional Proctored Coding Assessment
 *
 * Features:
 *  - Loads real AI-generated problems from backend
 *  - Multi-language support: JavaScript, Python, C++, Java
 *  - Run against visible test cases with real evaluation (Local VM sandbox / Python child-process / mock fallback)
 *  - Submit all problems for final scoring
 *  - Anti-cheat: fullscreen enforcement, tab detection, copy/paste monitoring
 *  - Timer with auto-submit
 *  - Per-problem code state (persisted across problem switches)
 *  - Theme Toggle support (Dark / Light)
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Play, ChevronLeft, ChevronRight, Send, Clock,
  CheckCircle2, XCircle, AlarmCheck, ShieldAlert,
  Maximize, Code2, Terminal, BookOpen, ChevronDown, CheckSquare, ShieldCheck,
  Sun, Moon
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";
import Editor from "@monaco-editor/react";

interface TestCase { input: string; expectedOutput: string; isHidden?: boolean; }

function generateStarterCode(problem: CodingProblem, lang: Language): string {
  if (!problem) return "";
  if (problem.starterCode?.[lang]) {
    return problem.starterCode[lang];
  }
  
  // Parse function signature from javascript starter code if available
  const jsCode = problem.starterCode?.javascript || "";
  const match = jsCode.match(/function\s+(\w+)\s*\(([^)]*)\)/);
  const funcName = match ? match[1] : (problem.title ? problem.title.charAt(0).toLowerCase() + problem.title.slice(1).replace(/\s+/g, "") : "solve");
  const paramsStr = match ? match[2] : "input";
  const params = paramsStr.split(",").map(p => p.trim()).filter(Boolean);

  if (lang === "javascript") {
    return `function ${funcName}(${params.join(", ")}) {\n  // Your solution here\n}`;
  }
  
  if (lang === "python") {
    return `def ${funcName}(${params.join(", ")}):\n    # Your solution here\n    pass`;
  }
  
  if (lang === "cpp") {
    const cppParams = params.map(p => {
      if (p.includes("num") || p === "target" || p === "k") return `int ${p}`;
      if (p.includes("arr") || p.includes("nums") || p.includes("list")) return `vector<int>& ${p}`;
      if (p.includes("str") || p === "s") return `string ${p}`;
      return `auto ${p}`;
    }).join(", ");
    
    let cppRet = "int";
    const lowerName = funcName.toLowerCase();
    if (lowerName.startsWith("is") || lowerName.startsWith("has") || lowerName.includes("valid")) cppRet = "bool";
    else if (lowerName.includes("sum") || lowerName.includes("array")) cppRet = "vector<int>";
    else if (lowerName.includes("string") || lowerName.includes("char")) cppRet = "string";

    return `class Solution {\npublic:\n    ${cppRet} ${funcName}(${cppParams}) {\n        // Your solution here\n    }\n};`;
  }
  
  if (lang === "java") {
    const javaParams = params.map(p => {
      if (p.includes("num") || p === "target" || p === "k") return `int ${p}`;
      if (p.includes("arr") || p.includes("nums") || p.includes("list")) return `int[] ${p}`;
      if (p.includes("str") || p === "s") return `String ${p}`;
      return `Object ${p}`;
    }).join(", ");
    
    let javaRet = "int";
    const lowerName = funcName.toLowerCase();
    if (lowerName.startsWith("is") || lowerName.startsWith("has") || lowerName.includes("valid")) javaRet = "boolean";
    else if (lowerName.includes("sum") || lowerName.includes("array")) javaRet = "int[]";
    else if (lowerName.includes("string") || lowerName.includes("char")) javaRet = "String";

    return `import java.util.*;\n\npublic class Solution {\n    public ${javaRet} ${funcName}(${javaParams}) {\n        // Your solution here\n    }\n}`;
  }
  
  return "";
}
interface CodingProblem {
  id: number;
  title: string;
  difficulty: string;
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  starterCode: Record<string, string>;
  testCases: TestCase[];
  marks: number;
  timeLimit: number;
  memoryLimit: number;
}

interface RunResult { passedCases: number; totalCases: number; passRate: number; executionTime: number; memory: number; error?: string; }

const LANGUAGES = ["javascript", "python", "cpp", "java"] as const;
type Language = typeof LANGUAGES[number];

const LANG_LABELS: Record<Language, string> = { javascript: "JavaScript", python: "Python 3", cpp: "C++", java: "Java" };

const SANDBOX_PROBLEMS: CodingProblem[] = [
  {
    id: 1, title: "Two Sum", difficulty: "Easy", marks: 30, timeLimit: 1000, memoryLimit: 256,
    description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.",
    examples: [{ input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "nums[0] + nums[1] == 9" }],
    constraints: ["2 <= nums.length <= 10^4", "Only one valid answer exists."],
    starterCode: {
      javascript: "function twoSum(nums, target) {\n  // Your solution here\n}",
      python: "def twoSum(nums, target):\n    # Your solution here\n    pass",
      cpp: "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Your solution here\n    }\n};",
      java: "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your solution here\n    }\n}",
    },
    testCases: [
      { input: "[2,7,11,15]\n9", expectedOutput: "[0,1]", isHidden: false },
      { input: "[3,2,4]\n6", expectedOutput: "[1,2]", isHidden: true },
    ],
  },
];

export default function CodingChallenges() {
  const navigate = useNavigate();
  const location = useLocation();
  const stateData = location.state as { assessmentId?: string; applicationId?: string; submissionId?: string; isSandbox?: boolean } | null;
  const isSandbox = stateData?.isSandbox || !stateData?.assessmentId;

  const [loadingAssessment, setLoadingAssessment] = useState(!isSandbox);
  const [loadError, setLoadError] = useState("");
  const [problems, setProblems] = useState<CodingProblem[]>([]);
  const [currentProblemIdx, setCurrentProblemIdx] = useState(0);
  const [language, setLanguage] = useState<Language>("javascript");
  const [codes, setCodes] = useState<Record<number, Record<Language, string>>>({});
  const [runResults, setRunResults] = useState<Record<number, RunResult>>({});
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState(90 * 60);
  const [activeTab, setActiveTab] = useState<"problem" | "terminal">("problem");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [violationCount, setViolationCount] = useState(0);
  const [maxViolations] = useState(3);
  const [showViolation, setShowViolation] = useState(false);
  const [violationMsg, setViolationMsg] = useState("");
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const submissionIdRef = useRef(stateData?.submissionId || "");
  const assessmentIdRef = useRef(stateData?.assessmentId || "");
  const applicationIdRef = useRef(stateData?.applicationId || "");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleEditorDidMount = (editor: any, monaco: any) => {
    // ── 1. JAVA AUTOCOMPLETE PROVIDER ────────────────────────────────
    monaco.languages.registerCompletionItemProvider("java", {
      provideCompletionItems: (model: any, position: any) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        const suggestions = [
          { label: "public", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "public", range },
          { label: "private", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "private", range },
          { label: "protected", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "protected", range },
          { label: "class", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "class", range },
          { label: "interface", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "interface", range },
          { label: "extends", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "extends", range },
          { label: "implements", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "implements", range },
          { label: "import", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "import ", range },
          { label: "static", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "static", range },
          { label: "final", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "final", range },
          { label: "void", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "void", range },
          { label: "int", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "int", range },
          { label: "double", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "double", range },
          { label: "float", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "float", range },
          { label: "boolean", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "boolean", range },
          { label: "char", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "char", range },
          { label: "String", kind: monaco.languages.CompletionItemKind.Class, insertText: "String", range },
          { label: "System", kind: monaco.languages.CompletionItemKind.Class, insertText: "System", range },
          { label: "Scanner", kind: monaco.languages.CompletionItemKind.Class, insertText: "Scanner", range },
          { label: "ArrayList", kind: monaco.languages.CompletionItemKind.Class, insertText: "ArrayList", range },
          { label: "HashMap", kind: monaco.languages.CompletionItemKind.Class, insertText: "HashMap", range },
          { label: "HashSet", kind: monaco.languages.CompletionItemKind.Class, insertText: "HashSet", range },
          { label: "List", kind: monaco.languages.CompletionItemKind.Interface, insertText: "List", range },
          { label: "Map", kind: monaco.languages.CompletionItemKind.Interface, insertText: "Map", range },
          { label: "Set", kind: monaco.languages.CompletionItemKind.Interface, insertText: "Set", range },
          { label: "Math", kind: monaco.languages.CompletionItemKind.Class, insertText: "Math", range },
          
          { label: "System.out.println", kind: monaco.languages.CompletionItemKind.Method, insertText: "System.out.println(${1:});", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range, detail: "Print a line to output stream" },
          { label: "System.out.print", kind: monaco.languages.CompletionItemKind.Method, insertText: "System.out.print(${1:});", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "Math.max", kind: monaco.languages.CompletionItemKind.Method, insertText: "Math.max(${1:a}, ${2:b})", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "Math.min", kind: monaco.languages.CompletionItemKind.Method, insertText: "Math.min(${1:a}, ${2:b})", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "Math.abs", kind: monaco.languages.CompletionItemKind.Method, insertText: "Math.abs(${1:x})", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "Arrays.toString", kind: monaco.languages.CompletionItemKind.Method, insertText: "Arrays.toString(${1:arr})", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          
          { label: "import java.util.*", kind: monaco.languages.CompletionItemKind.Module, insertText: "import java.util.*;", range },
          { label: "import java.io.*", kind: monaco.languages.CompletionItemKind.Module, insertText: "import java.io.*;", range },
          { label: "import java.math.*", kind: monaco.languages.CompletionItemKind.Module, insertText: "import java.math.*;", range },

          {
            label: "fori",
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: "for (int i = 0; i < ${1:limit}; i++) {\n\t$0\n}",
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "Indexed for-loop",
            range
          },
          {
            label: "fore",
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: "for (${1:Type} ${2:item} : ${3:collection}) {\n\t$0\n}",
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "Enhanced for-loop",
            range
          },
          {
            label: "psvm",
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: "public static void main(String[] args) {\n\t$0\n}",
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "Main method signature",
            range
          }
        ];
        return { suggestions };
      }
    });

    // ── 2. PYTHON AUTOCOMPLETE PROVIDER ──────────────────────────────
    monaco.languages.registerCompletionItemProvider("python", {
      provideCompletionItems: (model: any, position: any) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        const suggestions = [
          { label: "def", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "def ${1:func_name}(${2:args}):\n\t$0", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "class", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "class ${1:ClassName}:\n\tdef __init__(self):\n\t\t$0", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "import", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "import ", range },
          { label: "from", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "from ${1:module} import ${2:name}", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "if", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "if ${1:condition}:\n\t$0", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "elif", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "elif ${1:condition}:\n\t$0", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "else", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "else:\n\t$0", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "for", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "for ${1:item} in ${2:iterable}:\n\t$0", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "while", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "while ${1:condition}:\n\t$0", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "return", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "return ", range },
          { label: "self", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "self", range },
          { label: "None", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "None", range },
          { label: "True", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "True", range },
          { label: "False", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "False", range },
          
          { label: "print", kind: monaco.languages.CompletionItemKind.Function, insertText: "print($1)", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range, detail: "print(value, ..., sep=' ', end='\\n')" },
          { label: "len", kind: monaco.languages.CompletionItemKind.Function, insertText: "len($1)", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range, detail: "Returns the length of an object" },
          { label: "range", kind: monaco.languages.CompletionItemKind.Function, insertText: "range($1)", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "append", kind: monaco.languages.CompletionItemKind.Method, insertText: "append($1)", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range, detail: "Append item to list" },
          { label: "collections", kind: monaco.languages.CompletionItemKind.Module, insertText: "collections", range },
          { label: "math", kind: monaco.languages.CompletionItemKind.Module, insertText: "math", range },
          
          {
            label: "main",
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: "if __name__ == '__main__':\n\t$0",
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "Main entry point block",
            range
          },
          {
            label: "listcomp",
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: "[${1:x} for ${2:x} in ${3:iterable} if ${4:condition}]",
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "List comprehension",
            range
          }
        ];
        return { suggestions };
      }
    });

    // ── 3. JAVASCRIPT AUTOCOMPLETE PROVIDER ──────────────────────────
    monaco.languages.registerCompletionItemProvider("javascript", {
      provideCompletionItems: (model: any, position: any) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        const suggestions = [
          { label: "function", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "function ${1:funcName}(${2:args}) {\n\t$0\n}", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "const", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "const ${1:name} = $0;", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "let", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "let ${1:name} = $0;", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "return", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "return ", range },
          { label: "if", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "if (${1:condition}) {\n\t$0\n}", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "else", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "else {\n\t$0\n}", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "for", kind: monaco.languages.CompletionItemKind.Keyword, insertText: "for (let i = 0; i < ${1:limit}; i++) {\n\t$0\n}", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          
          { label: "console.log", kind: monaco.languages.CompletionItemKind.Method, insertText: "console.log($1);", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "Math.max", kind: monaco.languages.CompletionItemKind.Method, insertText: "Math.max($1)", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "Math.min", kind: monaco.languages.CompletionItemKind.Method, insertText: "Math.min($1)", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "JSON.stringify", kind: monaco.languages.CompletionItemKind.Method, insertText: "JSON.stringify($1)", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          { label: "JSON.parse", kind: monaco.languages.CompletionItemKind.Method, insertText: "JSON.parse($1)", insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range },
          
          {
            label: "map",
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: "map(${1:item} => $0)",
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "Array map snippet",
            range
          },
          {
            label: "filter",
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: "filter(${1:item} => $0)",
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "Array filter snippet",
            range
          },
          {
            label: "reduce",
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: "reduce((${1:acc}, ${2:val}) => $0, ${3:initial})",
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "Array reduce snippet",
            range
          }
        ];
        return { suggestions };
      }
    });
  };

  // ── Theme Configuration ──────────────────────────────────────
  const theme = {
    bg: isDarkMode ? "#0f172a" : "#f8fafc",
    cardBg: isDarkMode ? "#1e293b" : "#ffffff",
    border: isDarkMode ? "#334155" : "#e2e8f0",
    textPrimary: isDarkMode ? "#f8fafc" : "#0f172a",
    textSecondary: isDarkMode ? "#94a3b8" : "#64748b",
    optBg: isDarkMode ? "#0f172a" : "#ffffff",
    optBorder: isDarkMode ? "#334155" : "#cbd5e1",
    barBg: isDarkMode ? "#1e293b" : "#ffffff",
    barBorder: isDarkMode ? "#1e293b" : "#e2e8f0",
    terminalBg: isDarkMode ? "#0a0e1a" : "#f1f5f9",
    terminalText: isDarkMode ? "#f8fafc" : "#0f172a",
    codeBg: isDarkMode ? "#0f172a" : "#fafafa",
    codeText: isDarkMode ? "#e2e8f0" : "#1e293b"
  };

  const sessionStartedRef = useRef(false); // guard against double-mount (React Strict Mode)

  // ── Load Assessment ───────────────────────────────────────────

  useEffect(() => {
    if (isSandbox) {
      setProblems(SANDBOX_PROBLEMS);
      setTimeLeft(45 * 60);
      return;
    }

    // Prevent double-invocation (React Strict Mode mounts twice in dev)
    if (sessionStartedRef.current) return;
    sessionStartedRef.current = true;

    const loadAssessment = async () => {
      try {
        setLoadingAssessment(true);
        let submissionId = submissionIdRef.current;

        if (!submissionId && assessmentIdRef.current && applicationIdRef.current) {
          const sessionRes = await apiClient.post("/student/submissions/start", {
            assessmentId: assessmentIdRef.current,
            applicationId: applicationIdRef.current,
          });
          submissionId = sessionRes.data.data.id;
          submissionIdRef.current = submissionId;
          const data = sessionRes.data.data;
          if (data.expiresAt) {
            const remaining = Math.max(0, Math.floor((new Date(data.expiresAt).getTime() - Date.now()) / 1000));
            setTimeLeft(remaining);
          }
          if (data.codeAnswers) {
            setCodes(data.codeAnswers);
          }
        }

        const res = await apiClient.get(
          `/student/assessments/${assessmentIdRef.current}?applicationId=${applicationIdRef.current}`
        );
        if (res.data?.success) {
          const a = res.data.data;
          const prs: CodingProblem[] = a.questions || a.problems || [];
          if (prs.length === 0) {
            setLoadError("No coding challenges have been configured for this assessment.");
            return;
          }
          setProblems(prs);
          // Use server-calculated remaining time if we have a session, else use full duration
          if (!submissionIdRef.current) {
            setTimeLeft(a.durationMinutes * 60);
          }
        }
      } catch (err: any) {
        setLoadError(err.response?.data?.error?.message || "Failed to load coding challenges. Assessment might not be active.");
      } finally {
        setLoadingAssessment(false);
      }
    };

    loadAssessment();
  }, [isSandbox]);


  // ── Timer ─────────────────────────────────────────────────────

  useEffect(() => {
    if (testSubmitted || loadingAssessment) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [testSubmitted, loadingAssessment]);

  // ── Anti-cheat: Fullscreen change ────────────────────────────

  const enterFullscreen = () => {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
    setIsFullscreen(true);
  };

  useEffect(() => {
    const onFSChange = () => {
      const isFS = !!document.fullscreenElement;
      setIsFullscreen(isFS);
      if (!isFS && !testSubmitted) {
        triggerViolation("fullscreen_exit", "⚠️ Fullscreen exited. Return to fullscreen mode immediately to avoid auto-submission.");
      }
    };
    document.addEventListener("fullscreenchange", onFSChange);
    return () => document.removeEventListener("fullscreenchange", onFSChange);
  }, [testSubmitted]);

  // ── Anti-cheat: Tab switch ────────────────────────────────────

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && !testSubmitted) {
        triggerViolation("tab_switch", "🚫 Tab switch detected. Leaving the assessment environment is tracked.");
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [testSubmitted]);

  // ── Anti-cheat: Window blur ───────────────────────────────────

  useEffect(() => {
    const onBlur = () => {
      if (!testSubmitted) {
        triggerViolation("window_blur", "⚠️ Window focus lost. Focus on the test screen at all times.");
      }
    };
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, [testSubmitted]);

  // ── Anti-cheat: Copy/Paste block ──────────────────────────────

  useEffect(() => {
    const prevent = (e: ClipboardEvent) => {
      if (!testSubmitted) {
        e.preventDefault();
        triggerViolation("clipboard_attempt", "🚫 Copying, pasting, or cutting code is disabled during this exam.");
      }
    };
    document.addEventListener("copy", prevent);
    document.addEventListener("paste", prevent);
    document.addEventListener("cut", prevent);
    return () => {
      document.removeEventListener("copy", prevent);
      document.removeEventListener("paste", prevent);
      document.removeEventListener("cut", prevent);
    };
  }, [testSubmitted]);

  // ── Disable Developer shortcuts & Right click ─────────────────

  useEffect(() => {
    const preventRightClick = (e: Event) => e.preventDefault();
    const preventKeys = (e: KeyboardEvent) => {
      if (e.key === "F12" ||
          (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J" || e.key === "C")) ||
          (e.metaKey && e.altKey && (e.key === "i" || e.key === "j" || e.key === "c")) ||
          (e.ctrlKey && (e.key === "u" || e.key === "s" || e.key === "p")) ||
          (e.metaKey && (e.key === "u" || e.key === "s" || e.key === "p"))) {
        e.preventDefault();
        triggerViolation("devtool_key", "🚫 Developer options or save key bindings are disabled.");
      }
    };

    if (!testSubmitted) {
      document.addEventListener("contextmenu", preventRightClick);
      document.addEventListener("keydown", preventKeys);
    }
    return () => {
      document.removeEventListener("contextmenu", preventRightClick);
      document.removeEventListener("keydown", preventKeys);
    };
  }, [testSubmitted]);

  // ── Violation Logger ──────────────────────────────────────────

  const triggerViolation = async (type: string, message: string) => {
    if (testSubmitted) return;

    const newCount = violationCount + 1;
    setViolationCount(newCount);
    setViolationMsg(`${message}\n\nViolation ${newCount} of ${maxViolations}. Exceeding this limit auto-submits your work.`);
    setShowViolation(true);

    if (submissionIdRef.current && !isSandbox) {
      try {
        const res = await apiClient.post(`/student/submissions/${submissionIdRef.current}/violation`, { type });
        if (res.data?.data?.autoSubmitted) {
          setShowViolation(false);
          handleAutoSubmit();
        }
      } catch { /* ignored */ }
    }

    if (newCount >= maxViolations) {
      setTimeout(() => {
        setShowViolation(false);
        handleAutoSubmit();
      }, 3000);
    }
  };

  const handleAutoSubmit = () => {
    if (testSubmitted) return;
    handleSubmit(true);
  };

  // ── Run Code ──────────────────────────────────────────────────

  const handleRunCode = async () => {
    const currentProblem = problems[currentProblemIdx];
    const code = codes[currentProblem.id]?.[language] || currentProblem.starterCode?.[language] || "";

    setRunning(true);
    setActiveTab("terminal");
    try {
      let data;

      if (!isSandbox && submissionIdRef.current) {
        // Real assessment: use the authenticated run-code endpoint
        const res = await apiClient.post(
          `/student/submissions/${submissionIdRef.current}/run-code`,
          { code, language, questionId: currentProblem.id }
        );
        if (res.data?.success) data = res.data.data;
      } else {
        // Sandbox / practice mode: use generic run endpoint
        const res = await apiClient.post("/student/submissions/run", {
          code,
          language,
          testCases: currentProblem.testCases.filter(tc => !tc.isHidden),
        }).catch(() => null);
        if (res?.data?.success) data = res.data.data;
        else {
          // If no generic endpoint, mock a result for sandbox
          data = { passedCases: 0, totalCases: currentProblem.testCases.filter(tc => !tc.isHidden).length, passRate: 0, executionTime: 0, memory: 0, error: "Run not available in practice mode" };
        }
      }

      if (data) setRunResults(p => ({ ...p, [currentProblem.id]: data }));
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || "Failed to execute code. Check your code for syntax errors.";
      setRunResults(p => ({ ...p, [currentProblem.id]: { passedCases: 0, totalCases: 0, passRate: 0, executionTime: 0, memory: 0, error: msg } }));
    } finally {
      setRunning(false);
    }
  };


  // ── Submit Solution ───────────────────────────────────────────

  const handleSubmit = async (auto = false) => {
    if (testSubmitted || submitting) return;
    setShowSubmitConfirm(false);
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);

    try {
      // Build code payload: { [questionId]: "code string for selected language" }
      const code: Record<number, string> = {};
      problems.forEach(p => {
        code[p.id] = codes[p.id]?.[language] || p.starterCode?.[language] || "";
      });

      if (!isSandbox && submissionIdRef.current) {
        const res = await apiClient.post(`/student/submissions/${submissionIdRef.current}/submit-coding`, {
          code,       // { 1: "...", 2: "..." } — code per question for selected language
          language,
        });
        if (res.data?.success) {
          setResult(res.data.data);
        }
      }
    } catch (err) {
      console.error("Coding submission error:", err);
    } finally {
      setTestSubmitted(true);
      setSubmitting(false);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };


  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (loadingAssessment) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0f172a", gap: 16 }}>
        <div className="auth-loading-spinner" />
        <p style={{ color: "#94a3b8", fontSize: 13 }}>Initializing IDE resources...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0f172a", padding: 20 }}>
        <div style={{ background: "#1e293b", borderRadius: 16, border: "1px solid #334155", padding: "40px 24px", maxWidth: 440, width: "100%", textAlign: "center" }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(239,68,68,0.1)", color: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px auto" }}>
            <ShieldAlert size={28} />
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: "#f8fafc", margin: "0 0 10px 0" }}>Assessment Unavailable</h2>
          <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.6, margin: "0 0 24px 0" }}>{loadError}</p>
          <button onClick={() => navigate("/student/assessments")} className="sd-btn sd-btn-secondary sd-btn-sm" style={{ width: "100%" }}>
            Return to Assessments Hub
          </button>
        </div>
      </div>
    );
  }

  // ── Fullscreen Enforcer ───────────────────────────────────────

  if (!isFullscreen && !testSubmitted && problems.length > 0) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#0f172a", padding: 20 }}>
        <div style={{ background: "#1e293b", borderRadius: 16, border: "1px solid #334155", padding: "40px 32px", maxWidth: 520, width: "100%", textAlign: "center" }}>
          <div style={{ width: 64, height: 64, borderRadius: 14, background: "rgba(124,58,237,0.1)", color: "#c084fc", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px auto" }}>
            <Code2 size={32} />
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "#f8fafc", margin: "0 0 8px 0" }}>Coding Assessment</h2>
          <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.6, margin: "0 0 24px 0" }}>
            This is a proctored programming round. Solve the challenges using the built-in IDE environment. Enter fullscreen to initialize the editor.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, background: "#0f172a", padding: 16, borderRadius: 10, border: "1px solid #334155", textAlign: "left", marginBottom: 24 }}>
            {[
              "Fullscreen will be enforced throughout the round",
              "Tab switches and page blurs will log proctor violations",
              "External copy paste of programming codes is blocked",
              "Your code solutions are dynamically compiled against test suites"
            ].map(r => (
              <div key={r} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12.5, color: "#cbd5e1" }}>
                <ShieldAlert size={13} style={{ color: "#f59e0b", flexShrink: 0 }} />
                <span>{r}</span>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button onClick={enterFullscreen} className="sd-btn sd-btn-primary" style={{ width: "100%", justifyContent: "center", gap: 8, height: 44, fontSize: 14 }}>
              <Maximize size={15} /> Enter Fullscreen & Begin
            </button>
            <button onClick={() => navigate(-1)} style={{ background: "none", border: "none", color: "#64748b", fontSize: 12, cursor: "pointer", marginTop: 4, fontWeight: 500 }}>
              Cancel and Return
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Submitted State ───────────────────────────────────────────

  if (testSubmitted) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#0f172a", padding: 20 }}>
        <div style={{ background: "#1e293b", borderRadius: 16, border: "1px solid #334155", padding: "48px 32px", maxWidth: 500, width: "100%", textAlign: "center" }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(16,185,129,0.1)", color: "#10b981", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px auto" }}>
            <CheckCircle2 size={32} />
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "#f8fafc", margin: "0 0 12px 0" }}>Coding Assessment Submitted</h2>

          {result ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 20 }}>Your assessment codes have been graded successfully.</p>
              <div style={{ fontSize: 44, fontWeight: 900, color: result.passed ? "#10b981" : "#ef4444", marginBottom: 8, letterSpacing: "-0.02em" }}>
                {result.percentage}%
              </div>
              <div style={{ fontSize: 13, color: "#cbd5e1", fontWeight: 700, marginBottom: 20 }}>
                Score: {result.score} / {result.maxScore} marks · {result.passed ? "✓ Passed" : "✗ Below Pass Mark"}
              </div>
            </div>
          ) : (
            <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.6, margin: "0 0 24px 0" }}>
              {isSandbox
                ? "Your coding sandbox session is complete. You can now return to the Dashboard."
                : "Your code solutions have been successfully compiled and submitted. Scoring will be available once HR publishes results."}
            </p>
          )}

          <button onClick={() => navigate("/student/assessments")} className="sd-btn sd-btn-primary" style={{ width: "100%", justifyContent: "center" }}>
            Return to Assessments
          </button>
        </div>
      </div>
    );
  }

  const problem = problems[currentProblemIdx];
  const currentCode = codes[problem.id]?.[language] || generateStarterCode(problem, language);
  const currentRunResult = runResults[problem.id];
  const isUrgent = timeLeft < 600;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: theme.bg, color: theme.textPrimary, userSelect: "none", overflow: "hidden", transition: "all 0.2s ease" }}>
      {/* Top Header Panel */}
      <div style={{ height: 64, borderBottom: `1px solid ${theme.border}`, padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", background: theme.barBg, transition: "all 0.2s ease", zIndex: 10 }}>
        
        {/* Problems list tab switches */}
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ display: "flex", gap: 8 }}>
            {problems.map((p, i) => (
              <button
                key={p.id}
                onClick={() => setCurrentProblemIdx(i)}
                style={{
                  padding: "6px 14px", borderRadius: 8, fontSize: 12.5, fontWeight: 700, cursor: "pointer",
                  border: `1px solid ${i === currentProblemIdx ? "#3b82f6" : theme.border}`,
                  background: i === currentProblemIdx ? "#3b82f6" : theme.optBg,
                  color: i === currentProblemIdx ? "#fff" : theme.textPrimary, transition: "all 0.15s ease"
                }}
              >
                P{i + 1}: {p.title}
                {runResults[p.id] && (
                  <span style={{ marginLeft: 6, fontSize: 10, opacity: 0.9, fontWeight: 800 }}>
                    ({runResults[p.id].passRate}%)
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Timer */}
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          background: isUrgent ? "rgba(239,68,68,0.15)" : (isDarkMode ? "#0f172a" : "#f1f5f9"),
          border: `1px solid ${isUrgent ? "#ef4444" : theme.border}`,
          color: isUrgent ? "#ef4444" : theme.textPrimary,
          padding: "6px 16px", borderRadius: 8, fontWeight: 700
        }}>
          <Clock size={14} className={isUrgent ? "pulse" : ""} />
          <span style={{ fontFamily: "monospace", fontSize: 14 }}>{formatTime(timeLeft)}</span>
        </div>

        {/* Action Controls */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <select
            value={language}
            onChange={e => setLanguage(e.target.value as Language)}
            style={{
              background: theme.bg, color: theme.textPrimary, border: `1px solid ${theme.border}`,
              borderRadius: 8, padding: "6px 12px", fontSize: 12.5, cursor: "pointer", outline: "none"
            }}
          >
            {LANGUAGES.map(l => <option key={l} value={l}>{LANG_LABELS[l]}</option>)}
          </select>

          {/* Theme Toggle Button */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="sd-btn sd-btn-secondary sd-btn-sm"
            style={{ padding: 8, minWidth: "auto", display: "flex", alignItems: "center", justifyContent: "center", color: theme.textSecondary, borderColor: theme.border, background: "none" }}
            title="Toggle theme"
          >
            {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
          </button>

          <button
            onClick={handleRunCode}
            disabled={running}
            className="sd-btn sd-btn-secondary sd-btn-sm"
            style={{ gap: 6, borderColor: theme.border, background: "none", color: theme.textPrimary }}
          >
            {running ? <span className="spin" style={{ width: 12, height: 12, border: "2px solid #94a3b8", borderTopColor: "transparent", borderRadius: "50%", display: "inline-block" }} /> : <Play size={12} />}
            Run Tests
          </button>

          <button
            onClick={() => setShowSubmitConfirm(true)}
            className="sd-btn sd-btn-primary sd-btn-sm"
            style={{ background: "#3b82f6", borderColor: "#3b82f6", gap: 6 }}
          >
            <Send size={12} /> Submit Exam
          </button>
        </div>
      </div>

      {/* Main split */}
      <div style={{ display: "grid", gridTemplateColumns: "40% 1fr", flex: 1, overflow: "hidden" }}>
        
        {/* Left pane – Problem description */}
        <div style={{ overflowY: "auto", padding: 24, borderRight: `1px solid ${theme.border}`, background: theme.bg, transition: "all 0.2s ease" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
            <span style={{
              fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 4,
              background: problem.difficulty === "Easy" ? "rgba(16,185,129,0.15)" : problem.difficulty === "Medium" ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)",
              color: problem.difficulty === "Easy" ? "#10b981" : problem.difficulty === "Medium" ? "#f59e0b" : "#ef4444"
            }}>
              {problem.difficulty}
            </span>
            <span style={{ fontSize: 12, color: theme.textSecondary }}>{problem.marks} Marks · {problem.timeLimit}ms limit</span>
          </div>

          <h2 style={{ fontSize: 18, fontWeight: 800, color: theme.textPrimary, margin: "0 0 12px 0" }}>{problem.title}</h2>
          <p style={{ fontSize: 13.5, lineHeight: 1.7, color: isDarkMode ? "#cbd5e1" : "#334155", whiteSpace: "pre-wrap", margin: "0 0 24px 0" }}>
            {problem.description}
          </p>

          {problem.examples?.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: theme.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>
                Examples
              </div>
              {problem.examples.map((ex, ei) => (
                <div key={ei} style={{ background: theme.cardBg, border: `1px solid ${theme.border}`, borderRadius: 8, padding: 16, marginBottom: 12, fontFamily: "monospace", fontSize: 12.5, transition: "all 0.2s ease" }}>
                  <div style={{ marginBottom: 4 }}><span style={{ color: theme.textSecondary }}>Input:</span> <span style={{ color: theme.textPrimary }}>{ex.input}</span></div>
                  <div style={{ marginBottom: 4 }}><span style={{ color: theme.textSecondary }}>Output:</span> <span style={{ color: "#10b981" }}>{ex.output}</span></div>
                  {ex.explanation && <div style={{ color: theme.textSecondary, marginTop: 8, fontSize: 12, fontStyle: "italic" }}>Explanation: {ex.explanation}</div>}
                </div>
              ))}
            </div>
          )}

          {problem.constraints?.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: theme.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>
                Constraints
              </div>
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {problem.constraints.map((c, i) => (
                  <li key={i} style={{ fontSize: 12.5, color: theme.textSecondary, marginBottom: 6, fontFamily: "monospace" }}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right pane – Code Editor / Test terminal */}
        <div style={{ display: "flex", flexDirection: "column", overflow: "hidden", background: theme.cardBg, transition: "all 0.2s ease" }}>
          
          {/* Tab Selector */}
          <div style={{ display: "flex", background: isDarkMode ? "#182235" : "#e2e8f0", borderBottom: `1px solid ${theme.border}`, flexShrink: 0 }}>
            {[{ key: "problem", label: "Code Editor", icon: Code2 }, { key: "terminal", label: "Test Results", icon: Terminal }].map(t => {
              const Icon = t.icon;
              const isActive = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key as any)}
                  style={{
                    background: isActive ? theme.cardBg : "none",
                    color: isActive ? "#3b82f6" : theme.textSecondary,
                    border: "none",
                    borderBottom: isActive ? "2px solid #3b82f6" : "none",
                    padding: "12px 20px", fontSize: 12.5, fontWeight: 700,
                    cursor: "pointer", display: "flex", alignItems: "center", gap: 8
                  }}
                >
                  <Icon size={14} /> {t.label}
                </button>
              );
            })}
          </div>

          {/* Tab Contents */}
          {activeTab === "problem" ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              <Editor
                height="100%"
                language={language}
                theme={isDarkMode ? "vs-dark" : "light"}
                value={currentCode}
                onChange={(val) => {
                  const value = val || "";
                  setCodes(p => ({ ...p, [problem.id]: { ...(p[problem.id] || {}), [language]: value } }));
                }}
                onMount={handleEditorDidMount}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: "on",
                  roundedSelection: true,
                  scrollBeyondLastLine: false,
                  readOnly: testSubmitted || submitting,
                  suggestOnTriggerCharacters: true,
                  quickSuggestions: {
                    other: true,
                    comments: true,
                    strings: true,
                  },
                  snippetSuggestions: "inline",
                  parameterHints: {
                    enabled: true,
                  },
                  hover: {
                    enabled: true,
                  },
                  bracketPairColorization: {
                    enabled: true,
                  },
                  folding: true,
                  formatOnType: true,
                  formatOnPaste: true,
                  wordBasedSuggestions: "allDocuments",
                  acceptSuggestionOnEnter: "on",
                  inlineSuggest: {
                    enabled: true,
                  },
                  tabCompletion: "on",
                  autoClosingBrackets: "always",
                  autoClosingQuotes: "always",
                  automaticLayout: true,
                }}
              />
            </div>
          ) : (
            <div style={{ flex: 1, overflow: "auto", padding: 24, background: theme.terminalBg, color: theme.terminalText }}>
              {currentRunResult ? (
                <div>
                  {/* Error banner — show if execution failed */}
                  {currentRunResult.error && (
                    <div style={{ marginBottom: 16, padding: "12px 16px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.4)", borderRadius: 8, fontFamily: "monospace", fontSize: 12.5, color: "#f87171" }}>
                      <div style={{ fontWeight: 800, marginBottom: 4 }}>⚠ Execution Error</div>
                      <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-all" }}>{currentRunResult.error}</div>
                    </div>
                  )}
                  {!currentRunResult.error && (
                  <div style={{ marginBottom: 20, display: "flex", gap: 16, alignItems: "center" }}>
                    <span style={{ color: currentRunResult.passRate === 100 ? "#10b981" : "#f59e0b", fontSize: 32, fontWeight: 900 }}>
                      {currentRunResult.passedCases} / {currentRunResult.totalCases}
                    </span>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800 }}>Test Cases Passed</div>
                      <div style={{ fontSize: 12, color: theme.textSecondary, marginTop: 2 }}>
                        Execution: {currentRunResult.executionTime}ms · Memory: {currentRunResult.memory}KB
                      </div>
                    </div>
                  </div>
                  )}

                  {!currentRunResult.error && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {problem.testCases.filter(tc => !tc.isHidden).map((tc, i) => {
                      const passed = i < currentRunResult.passedCases;
                      return (
                        <div key={i} style={{ background: theme.cardBg, borderRadius: 8, border: `1px solid ${passed ? theme.border : "rgba(239,68,68,0.2)"}`, padding: 16, fontFamily: "monospace", fontSize: 12.5 }}>
                          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                            {passed ? <CheckCircle2 size={14} color="#10b981" /> : <XCircle size={14} color="#ef4444" />}
                            <span style={{ color: passed ? "#10b981" : "#ef4444", fontWeight: 800 }}>
                              Test Case {i + 1}: {passed ? "PASSED" : "FAILED"}
                            </span>
                          </div>
                          <div style={{ color: theme.textPrimary, marginTop: 4 }}>Input: {tc.input}</div>
                          <div style={{ color: theme.textSecondary }}>Expected: {tc.expectedOutput}</div>
                        </div>
                      );
                    })}
                  </div>
                  )}
                  {currentRunResult.totalCases > problem.testCases.filter(tc => !tc.isHidden).length && (
                    <div style={{ fontSize: 11, color: "#64748b", fontStyle: "italic", marginTop: 14 }}>
                      * Remaining hidden test cases will be validated upon submission.
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "60%", color: "#64748b", gap: 10 }}>
                  <Terminal size={24} />
                  <span style={{ fontSize: 13 }}>Click "Run Tests" to evaluate your code outputs.</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Violation warning modal */}
      {showViolation && (
        <div className="sd-modal-overlay">
          <div className="sd-modal" style={{ maxWidth: 440, borderColor: "#ef4444", background: theme.cardBg }}>
            <div className="sd-modal-header" style={{ borderBottom: "none" }}>
              <div className="sd-modal-icon" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}>
                <ShieldAlert size={20} />
              </div>
              <div>
                <div className="sd-modal-title" style={{ color: "#ef4444" }}>Proctor Violation Logged</div>
              </div>
            </div>
            <div className="sd-modal-body">
              <p style={{ fontSize: 13, color: theme.textPrimary, lineHeight: 1.6, whiteSpace: "pre-line", margin: 0 }}>
                {violationMsg}
              </p>
            </div>
            <div className="sd-modal-footer">
              <button
                onClick={() => { setShowViolation(false); enterFullscreen(); }}
                className="sd-btn"
                style={{ background: "#ef4444", color: "#fff", border: "none", width: "100%", justifyContent: "center" }}
              >
                Acknowledge Violation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Submit modal */}
      {showSubmitConfirm && (
        <div className="sd-modal-overlay">
          <div className="sd-modal" style={{ maxWidth: 420, background: theme.cardBg }}>
            <div className="sd-modal-header">
              <div className="sd-modal-icon" style={{ background: "rgba(16,185,129,0.1)", color: "#10b981" }}>
                <CheckSquare size={20} />
              </div>
              <div>
                <div className="sd-modal-title" style={{ color: theme.textPrimary }}>Submit Coding Assessment</div>
              </div>
            </div>
            <div className="sd-modal-body">
              <p style={{ fontSize: 13, color: theme.textSecondary, lineHeight: 1.5, margin: 0 }}>
                Are you sure you want to submit all solutions? This will submit your current code buffers for all problems.
                <br /><br />
                This action is final and cannot be reversed.
              </p>
            </div>
            <div className="sd-modal-footer">
              <button onClick={() => setShowSubmitConfirm(false)} className="sd-btn sd-btn-secondary">
                Go Back
              </button>
              <button onClick={() => handleSubmit(false)} disabled={submitting} className="sd-btn sd-btn-primary" style={{ background: "#10b981", borderColor: "#10b981" }}>
                {submitting ? "Submitting..." : "Confirm Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
