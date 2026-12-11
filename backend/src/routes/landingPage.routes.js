const express = require("express");
const { param } = require("express-validator");

const {
  create,
  getByEventId,
  update,
  getPublished,
} = require("../controllers/landingPage.controller");

const authenticateOrganization = require("../middlewares/auth.middleware");
const {
  validateLandingPageCreation,
} = require("../validators/landingPage.validator");


const {
  validateLandingPageUpdate,
} = require("../validators/landingPageUpdate.validator");
const validateRequest = require("../middlewares/validateRequest");

const router = express.Router();

// Create a landing page for an event
router.post(
  "/",
  authenticateOrganization,
  validateLandingPageCreation,
  validateRequest,
  create
);

// Get an organization's landing page for an event
router.get(
  "/:eventId",
  authenticateOrganization,
  [
    param("eventId")
      .isMongoId()
      .withMessage("Please provide a valid event ID"),
  ],
  validateRequest,
  getByEventId
);

// Update an organization's landing page
router.patch(
  "/:eventId",
  authenticateOrganization,
  [
    param("eventId")
      .isMongoId()
      .withMessage("Please provide a valid event ID"),
  ],
  validateLandingPageUpdate,
  validateRequest,
  update
);

// Get a published landing page publicly (no authentication)
router.get(
  "/public/:eventId",
  [
    param("eventId")
      .isMongoId()
      .withMessage("Please provide a valid event ID"),
  ],
  validateRequest,
  getPublished
);

module.exports = router;