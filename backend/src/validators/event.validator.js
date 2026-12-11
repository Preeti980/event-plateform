const { body } = require("express-validator");

const validateEventCreation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Event name is required")
    .isLength({ min: 3, max: 150 })
    .withMessage("Event name must be between 3 and 150 characters"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Event description is required")
    .isLength({ max: 5000 })
    .withMessage("Description cannot exceed 5000 characters"),

  body("category")
    .trim()
    .notEmpty()
    .withMessage("Event category is required"),

  body("eventDate")
    .notEmpty()
    .withMessage("Event date is required")
    .isISO8601()
    .withMessage("Please provide a valid event date"),

  body("startTime")
    .notEmpty()
    .withMessage("Start time is required")
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage("Start time must be in HH:mm format"),

  body("endTime")
    .notEmpty()
    .withMessage("End time is required")
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage("End time must be in HH:mm format"),

  body("mode")
    .notEmpty()
    .withMessage("Event mode is required")
    .isIn(["online", "offline"])
    .withMessage("Event mode must be online or offline"),

  body("venue")
    .optional()
    .isString()
    .withMessage("Venue must be a string")
    .trim(),

  body("organizerName")
    .trim()
    .notEmpty()
    .withMessage("Organizer name is required"),

  body("organizerEmail")
    .trim()
    .notEmpty()
    .withMessage("Organizer email is required")
    .isEmail()
    .withMessage("Please provide a valid organizer email")
    .normalizeEmail(),

  body("organizerPhone")
    .trim()
    .notEmpty()
    .withMessage("Organizer phone is required")
    .isMobilePhone("any")
    .withMessage("Please provide a valid organizer phone number"),
];

module.exports = {
  validateEventCreation,
};