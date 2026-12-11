const express = require("express");
const {
  createRegistration,
  getEventRegistrations,
  checkInRegistration,
  cancelRegistration,
  exportEventRegistrations,
} = require("../controllers/attendeeRegistration.controller");
const {
  validateAttendeeRegistration,
} = require("../validators/attendeeRegistration.validator");
const authenticateOrganization = require("../middlewares/auth.middleware");

const router = express.Router();

// Public attendee registration
router.post("/", validateAttendeeRegistration, createRegistration);

// Organizer-only attendee listing
router.get(
  "/event/:eventId",
  authenticateOrganization,
  getEventRegistrations
);

// Organizer-only attendee check-in
router.patch(
  "/:registrationId/check-in",
  authenticateOrganization,
  checkInRegistration
);

// Organizer-only registration cancellation
router.patch(
  "/:registrationId/cancel",
  authenticateOrganization,
  cancelRegistration
);

// Organizer-only CSV export
router.get(
  "/event/:eventId/export",
  authenticateOrganization,
  exportEventRegistrations
);
module.exports = router;