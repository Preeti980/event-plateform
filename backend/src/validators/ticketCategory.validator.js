const { body, param } = require("express-validator");

const validateCreateTicketCategory = [
  body("eventId")
    .notEmpty()
    .withMessage("Event ID is required")
    .isMongoId()
    .withMessage("Please provide a valid event ID"),

  body("name")
    .trim()
    .notEmpty()
    .withMessage("Ticket category name is required")
    .isLength({ max: 100 })
    .withMessage("Name must be 100 characters or fewer"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string"),

  body("price")
    .exists()
    .withMessage("Ticket price is required")
    .isFloat({ min: 0 })
    .withMessage("Price must be zero or greater"),

  body("capacity")
    .exists()
    .withMessage("Ticket capacity is required")
    .isInt({ min: 1 })
    .withMessage("Capacity must be a positive integer"),

  body("salesStart")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("Sales start must be a valid date"),

  body("salesEnd")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("Sales end must be a valid date"),
];

const validateUpdateTicketCategory = [
  param("ticketId")
    .isMongoId()
    .withMessage("Please provide a valid ticket category ID"),

  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty")
    .isLength({ max: 100 })
    .withMessage("Name must be 100 characters or fewer"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string"),

  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price must be zero or greater"),

  body("capacity")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Capacity must be a positive integer"),

  body("salesStart")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("Sales start must be a valid date"),

  body("salesEnd")
    .optional({ values: "null" })
    .isISO8601()
    .withMessage("Sales end must be a valid date"),

  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status must be active or inactive"),
];

module.exports = {
  validateCreateTicketCategory,
  validateUpdateTicketCategory,
};