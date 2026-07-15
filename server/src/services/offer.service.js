/**
 * Offer Letter Service
 *
 * Manages the complete offer letter lifecycle:
 *  - AI-drafted offer letter generation
 *  - HR review and editing
 *  - Sending offer to candidate (Firestore + notification)
 *  - Student acceptance / declination
 */

const { db, FieldValue } = require("../config/firebase");
const { NotFoundError, ForbiddenError, ConflictError } = require("../utils/errors");
const { draftOfferLetter } = require("./ai.service");
const { logger } = require("../utils/logger");

const formatDate = (date = new Date()) =>
  date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

// ── Generate Offer Letter ─────────────────────────────────────────

const generateOffer = async (applicationId, companyName, offerConfig) => {
  const appDoc = await db.collection("applications").doc(applicationId).get();
  if (!appDoc.exists) throw new NotFoundError("Application");
  const appData = appDoc.data();
  if (appData.companyName !== companyName) throw new ForbiddenError("Access denied");

  // Fetch recruitment data for context
  const jobDoc = await db.collection("recruitments").doc(appData.recruitmentId).get();
  const jobData = jobDoc.exists ? jobDoc.data() : {};

  const candidateData = {
    name: appData.studentName,
    email: appData.studentEmail,
    mcqScore: appData.mcqScore || 0,
    codingScore: appData.codingScore || 0,
    interviewScore: appData.interviewScore || 0,
  };

  const recruitmentData = {
    title: appData.role,
    companyName: appData.companyName,
    location: appData.location || jobData.location || "Remote",
    salary: offerConfig.salary || appData.salary || jobData.salary || "As discussed",
  };

  // Call AI to draft offer letter
  const draftedLetter = await draftOfferLetter(candidateData, recruitmentData, offerConfig);

  const id = db.collection("offerLetters").doc().id;
  const offer = {
    id,
    applicationId,
    recruitmentId: appData.recruitmentId,
    companyName,
    studentId: appData.studentId,
    studentName: appData.studentName,
    studentEmail: appData.studentEmail,
    role: appData.role,
    subject: draftedLetter.subject,
    body: draftedLetter.body,
    salary: offerConfig.salary || recruitmentData.salary,
    startDate: offerConfig.startDate || "",
    benefits: offerConfig.benefits || [],
    expiresAt: offerConfig.expiresAt || null,
    status: "draft",                // draft → sent → accepted | declined | expired
    hrNotes: offerConfig.notes || "",
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  await db.collection("offerLetters").doc(id).set(offer);
  logger.info(`[OfferService] Generated offer letter ${id} for application ${applicationId}`);
  return offer;
};

// ── Update/Edit Offer ─────────────────────────────────────────────

const updateOffer = async (offerId, companyName, updates) => {
  const ref = db.collection("offerLetters").doc(offerId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Offer letter");
  if (doc.data().companyName !== companyName) throw new ForbiddenError("Access denied");
  if (doc.data().status !== "draft") throw new ConflictError("Only draft offers can be edited");

  const { id: _id, companyName: _c, studentId: _s, createdAt, ...safeUpdates } = updates;
  await ref.update({ ...safeUpdates, updatedAt: FieldValue.serverTimestamp() });
  const updated = await ref.get();
  return { id: offerId, ...updated.data() };
};

// ── Send Offer ────────────────────────────────────────────────────

const sendOffer = async (offerId, companyName) => {
  const ref = db.collection("offerLetters").doc(offerId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Offer letter");
  const data = doc.data();
  if (data.companyName !== companyName) throw new ForbiddenError("Access denied");
  if (data.status === "sent") throw new ConflictError("Offer already sent");

  await ref.update({
    status: "sent",
    sentAt: new Date().toISOString(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  // Update application status
  await db.collection("applications").doc(data.applicationId).update({
    status: "offered",
    stageLabel: "Offer Sent",
    offerId,
    updatedAt: FieldValue.serverTimestamp(),
  });

  // Notify student via in-app notification
  try {
    const notifId = db.collection("notifications").doc().id;
    await db.collection("notifications").doc(notifId).set({
      id: notifId,
      targetRole: "student",
      targetStudentId: data.studentId,
      offerId,
      title: `🎉 Offer Letter – ${data.role} at ${data.companyName}`,
      message: `Congratulations! An offer letter for the ${data.role} position at ${data.companyName} has been sent to you. Please review and respond within the deadline.`,
      read: false,
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch (err) {
    logger.warn(`[OfferService] Notification failed: ${err.message}`);
  }

  // Send the offer letter email via SMTP
  try {
    const emailService = require("./email.service");
    // Format body with paragraph breaks for HTML view
    const htmlBody = `<h3>Congratulations!</h3>
    <p>You have received an employment offer from <strong>${data.companyName}</strong>.</p>
    <hr/>
    <div style="font-family: 'Times New Roman', Times, serif; font-size: 14px; white-space: pre-wrap; line-height: 1.6; padding: 20px; background: #fafafa; border: 1px solid #eee; border-radius: 8px;">
      ${data.body.replace(/\n/g, "<br/>")}
    </div>
    <hr/>
    <p>Please log in to your candidate portal to accept or decline the offer.</p>
    <p><a href="${process.env.FRONTEND_URL || "http://localhost:5173"}/student-login">Respond to Offer Letter</a></p>
    <p>Best regards,<br/>The Talent Acquisition Team</p>`;

    await emailService.sendMail(
      data.studentEmail,
      data.subject || `Offer of Employment – ${data.role} at ${data.companyName}`,
      htmlBody
    );
  } catch (err) {
    logger.warn(`[OfferService] Failed to send offer letter email: ${err.message}`);
  }

  return { id: offerId, status: "sent" };
};

// ── HR List ───────────────────────────────────────────────────────

const getOffersByCompany = async (companyName) => {
  const snap = await db.collection("offerLetters")
    .where("companyName", "==", companyName)
    .get();

  const offers = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  offers.sort((a, b) => {
    const tA = a.createdAt?._seconds || 0;
    const tB = b.createdAt?._seconds || 0;
    return tB - tA;
  });
  return offers;
};

const getOffersByRecruitment = async (recruitmentId, companyName) => {
  const jobDoc = await db.collection("recruitments").doc(recruitmentId).get();
  if (!jobDoc.exists) throw new NotFoundError("Recruitment");
  if (jobDoc.data().companyName !== companyName) throw new ForbiddenError("Access denied");

  const snap = await db.collection("offerLetters")
    .where("recruitmentId", "==", recruitmentId)
    .get();

  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ── Student Actions ───────────────────────────────────────────────

const getStudentOffers = async (studentId) => {
  const snap = await db.collection("offerLetters")
    .where("studentId", "==", studentId)
    .where("status", "in", ["sent", "accepted", "declined"])
    .get();

  return snap.docs.map(d => {
    const data = d.data();
    return {
      id: d.id,
      role: data.role,
      companyName: data.companyName,
      salary: data.salary,
      startDate: data.startDate,
      benefits: data.benefits,
      subject: data.subject,
      body: data.body,
      status: data.status,
      sentAt: data.sentAt,
      expiresAt: data.expiresAt,
    };
  });
};

const respondToOffer = async (offerId, studentId, response, reason) => {
  // response: "accepted" | "declined"
  const ref = db.collection("offerLetters").doc(offerId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Offer letter");
  const data = doc.data();
  if (data.studentId !== studentId) throw new ForbiddenError("Access denied");
  if (data.status !== "sent") throw new ConflictError("Offer is not in a state that can be responded to");

  // Check expiry
  if (data.expiresAt && new Date() > new Date(data.expiresAt)) {
    await ref.update({ status: "expired", updatedAt: FieldValue.serverTimestamp() });
    throw new ConflictError("This offer has expired");
  }

  await ref.update({
    status: response,
    responseAt: new Date().toISOString(),
    declineReason: response === "declined" ? (reason || "") : null,
    updatedAt: FieldValue.serverTimestamp(),
  });

  const appStatus = response === "accepted" ? "hired" : "offer_declined";
  await db.collection("applications").doc(data.applicationId).update({
    status: appStatus,
    stageLabel: response === "accepted" ? "Hired" : "Offer Declined",
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { id: offerId, status: response };
};

module.exports = {
  generateOffer,
  updateOffer,
  sendOffer,
  getOffersByCompany,
  getOffersByRecruitment,
  getStudentOffers,
  respondToOffer,
};
