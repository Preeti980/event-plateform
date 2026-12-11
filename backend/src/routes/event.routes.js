const express = require("express");

const authenticateOrganization = require("../middlewares/auth.middleware");
const {
  validateEventCreation,
} = require("../validators/event.validator");
const validateRequest = require("../middlewares/validateRequest");

const {
  create,
  getStats, update,
    updateRegistration,getAll,
     getOne,  getPublic,
     publish
} = require("../controllers/event.controller");

const router = express.Router();

// Public: Get published event details
router.get("/public/:eventId", getPublic);

// Organizer-only: Publish an event
router.patch(
  "/:eventId/publish",
  authenticateOrganization,
  publish
);


// Get all events belonging to the logged-in organization
router.get(
  "/",
  authenticateOrganization,
  getAll
);

// Get one event belonging to the logged-in organization
router.get(
  "/:eventId",
  authenticateOrganization,
  getOne
);

// Organizer-only event statistics
router.get(
  "/:eventId/stats",
  authenticateOrganization,
  getStats
);

// Create a new event
router.post(
  "/",
  authenticateOrganization,
  validateEventCreation,
  validateRequest,
  create
);

// Organizer-only event update
router.patch(
  "/:eventId",
  authenticateOrganization,
  update
);

// Organizer-only: close or reopen event registrations
router.patch(
  "/:eventId/registration-status",
  authenticateOrganization,
  updateRegistration
);

module.exports = router;