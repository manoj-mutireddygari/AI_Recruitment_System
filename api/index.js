const dotenv = require("dotenv");
// Load environment variables
dotenv.config();

// Require Express app instance
const app = require("../server/src/app");

// Export Express app as a serverless handler for Vercel
module.exports = app;
