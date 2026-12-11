const express = require("express");

const authenticateOrganization = require("../middlewares/auth.middleware");

const {
  getStats,
} = require("../controllers/dashboard.controller");

const router = express.Router();

// Get organization dashboard statistics
router.get(
  "/stats",
  authenticateOrganization,
  getStats
);

module.exports = router;