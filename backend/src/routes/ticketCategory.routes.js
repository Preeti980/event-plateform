
const express = require("express");

const authenticateOrganization = require("../middlewares/auth.middleware");

const {
  validateCreateTicketCategory,
  validateUpdateTicketCategory,
} = require("../validators/ticketCategory.validator");

const {
  createCategory,
  getCategories,
  updateCategory,
  getPublicCategories,
} = require("../controllers/ticketCategory.controller");

const router = express.Router();

// Public: Get available ticket categories for a published event
router.get("/public/event/:eventId", getPublicCategories);

// Organizer-only routes
router.use(authenticateOrganization);

router.post(
  "/",
  validateCreateTicketCategory,
  createCategory
);

router.get("/event/:eventId", getCategories);

router.patch(
  "/:ticketId",
  validateUpdateTicketCategory,
  updateCategory
);

module.exports = router;
