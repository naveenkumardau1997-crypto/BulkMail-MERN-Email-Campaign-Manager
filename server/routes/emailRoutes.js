const express = require("express");
const router = express.Router();

const {
  sendBulkEmail,
  getEmailHistory,
  getDashboardStats,
} = require("../controllers/emailController");

const upload = require("../middleware/upload");

// Send email with multiple attachments
router.post("/send", upload.array("attachments", 5), sendBulkEmail);

// Email history
router.get("/history", getEmailHistory);

// Dashboard statistics
router.get("/dashboard", getDashboardStats);

module.exports = router;