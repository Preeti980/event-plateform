const express = require("express");

const authenticateOrganization = require("../middlewares/auth.middleware");
const { validateRegistrationFormCreation } = require("../validators/registrationForm.validator");

const {
  createForm,
  getForm,
  updateForm,
  publishForm,
  getPublicForm,
  updatePublishedOptions,
} = require("../controllers/registrationForm.controller");

const router = express.Router();

// Public route — no authentication
router.get("/public/:eventId", getPublicForm);

// Organization-authenticated routes
router.post(
  "/",
  authenticateOrganization,
  validateRegistrationFormCreation,
  createForm
);

router.get("/:eventId", authenticateOrganization, getForm);

router.patch(
  "/:eventId",
  authenticateOrganization,
  validateRegistrationFormCreation,
  updateForm
);

router.patch(
  "/:eventId/publish",
  authenticateOrganization,
  publishForm
);

router.patch(
  "/:eventId/options",
  authenticateOrganization,
  updatePublishedOptions
);

module.exports = router;