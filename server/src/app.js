/**
 * Elevate Express Application
 * 
 * Central app configuration with enterprise-grade security middleware.
 * Mounts all route handlers under /api prefix.
 */
const express     = require("express");
const helmet      = require("helmet");
const cors        = require("cors");
const compression = require("compression");

const { globalLimiter } = require("./middleware/rateLimiter");
const { errorHandler }  = require("./middleware/errorHandler");
const { httpLogger }    = require("./utils/logger");
const { NotFoundError } = require("./utils/errors");

// Route imports
const authRoutes  = require("./routes/auth.routes");
const userRoutes  = require("./routes/user.routes");
const adminRoutes = require("./routes/admin");
const studentRoutes = require("./routes/student.routes");
const hrRoutes      = require("./routes/hr.routes");

const app = express();

// ── Security headers ────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy:    false, // Disabled for API-only server
  crossOriginEmbedderPolicy: false,
}));

// ── CORS — only allow configured frontend origin ────────────────
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
app.use(cors({
  origin:      FRONTEND_URL,
  credentials: true,
  methods:     ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge:      86400, // 24h preflight cache
}));

// ── Compression ─────────────────────────────────────────────────
app.use(compression());

// ── Body parser — limit payload size ────────────────────────────
// 10mb to accommodate coding submissions and PDF resume uploads
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: false, limit: "10mb" }));

// ── HTTP request logging ────────────────────────────────────────
app.use(httpLogger);

// ── Rate limiting (global) ──────────────────────────────────────
app.use("/api", globalLimiter);

// ── Health check (bypasses rate limiter) ─────────────────────────
app.get("/api/health", async (req, res) => {
  const { db, auth } = require("./config/firebase");
  
  const status = {
    status: "ok",
    timestamp: new Date().toISOString(),
    services: {
      apiGateway: "online",
      firestore: "offline",
      firebaseAuth: "offline",
      emailService: "offline",
      aiService: "offline"
    }
  };

  // 1. Check Firestore
  try {
    await db.collection("system_config").limit(1).get();
    status.services.firestore = "online";
  } catch (err) {
    status.status = "error";
    status.services.firestore = "offline";
  }

  // 2. Check Firebase Auth
  try {
    await auth.listUsers({ maxResults: 1 });
    status.services.firebaseAuth = "online";
  } catch (err) {
    console.warn(`[HealthCheck] Firebase Auth check failed: ${err.message}`);
    status.status = "error";
    status.services.firebaseAuth = "offline";
  }

  // 3. Check AI Service Configuration (load dynamically from settings or env)
  try {
    const doc = await db.collection("system_config").doc("settings").get();
    let hasAIKey = !!(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY);
    if (doc.exists) {
      const data = doc.data();
      if (data.openaiKey || data.geminiKey) {
        hasAIKey = true;
      }
    }
    status.services.aiService = hasAIKey ? "online" : "offline";
  } catch (err) {
    status.services.aiService = "offline";
  }

  // 4. Check Email Service Configuration (load dynamically)
  try {
    const doc = await db.collection("system_config").doc("settings").get();
    let hasSMTP = !!process.env.SMTP_HOST;
    if (doc.exists) {
      const data = doc.data();
      if (data.smtpUser && data.smtpPass) {
        hasSMTP = true;
      }
    }
    status.services.emailService = hasSMTP ? "online" : "offline";
  } catch (err) {
    status.services.emailService = "offline";
  }

  res.json(status);
});

const path = require("path");
const fs = require("fs");
const distPath = path.join(__dirname, "..", "..", "dist");

console.log("[DEBUG app.js] distPath resolves to:", distPath);
console.log("[DEBUG app.js] distPath directory exists:", fs.existsSync(distPath));
if (fs.existsSync(distPath)) {
  console.log("[DEBUG app.js] distPath files:", fs.readdirSync(distPath));
} else {
  console.log("[DEBUG app.js] Parent directory contents:", fs.readdirSync(path.join(__dirname, "..", "..")));
}

// Serve client static files
app.use(express.static(distPath));

// ── API Routes ──────────────────────────────────────────────────
app.use("/api/auth",    authRoutes);
app.use("/api/user",    userRoutes);
app.use("/api/admin",   adminRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/hr",      hrRoutes);

// ── Client-side SPA routing fallback ─────────────────────────────
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) {
    return next();
  }
  res.sendFile(path.join(distPath, "index.html"));
});

// ── 404 handler — unknown routes ────────────────────────────────
app.use((req, res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl}`));
});

// ── Centralized error handler (MUST be last) ────────────────────
app.use(errorHandler);

module.exports = app;
