const express = require("express");

const {
  register,
  getProfile,
} = require("../controllers/organization.controller");

const {
  login,
} = require("../controllers/login.controller");

const {
  validateOrganizationRegistration,
} = require("../validators/organization.validator");

const {
  validateOrganizationLogin,
} = require("../validators/login.validator");

const authenticateOrganization = require("../middlewares/auth.middleware");

const validateRequest = require("../middlewares/validateRequest");

const router = express.Router();

// Organization registration
router.post(
  "/register",
  validateOrganizationRegistration,
  validateRequest,
  register
);

// Organization login
router.post(
  "/login",
  validateOrganizationLogin,
  validateRequest,
  login
);

// Get organization profile
router.get(
  "/me",
  authenticateOrganization,
  getProfile
);

module.exports = router;