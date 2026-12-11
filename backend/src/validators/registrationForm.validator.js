
const { body } = require("express-validator");

const validateRegistrationFormCreation = [
  body("eventId")
    .trim()
    .notEmpty()
    .withMessage("Event ID is required")
    .isMongoId()
    .withMessage("Please provide a valid event ID"),

  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Form title cannot be empty")
    .isLength({ max: 150 })
    .withMessage("Form title cannot exceed 150 characters"),

  body("fields")
    .optional()
    .isArray()
    .withMessage("Fields must be an array"),

  body("fields.*.label")
    .if(body("fields").exists())
    .trim()
    .notEmpty()
    .withMessage("Field label is required"),

  body("fields.*.name")
    .if(body("fields").exists())
    .trim()
    .notEmpty()
    .withMessage("Field name is required")
    .matches(/^[a-zA-Z][a-zA-Z0-9_]*$/)
    .withMessage(
      "Field name must start with a letter and contain only letters, numbers, or underscores"
    ),

  body("fields.*.type")
    .if(body("fields").exists())
    .notEmpty()
    .withMessage("Field type is required")
    .isIn([
      "text",
      "email",
      "phone",
      "number",
      "textarea",
      "select",
      "radio",
      "checkbox",
      "date",
    ])
    .withMessage("Invalid field type"),

  body("fields.*.placeholder")
    .optional()
    .isString()
    .withMessage("Placeholder must be a string"),

  body("fields.*.required")
    .optional()
    .isBoolean()
    .withMessage("Required must be a boolean"),

  body("fields.*.options")
    .optional()
    .isArray()
    .withMessage("Field options must be an array"),

  body("fields.*.options.*")
    .optional()
    .isString()
    .withMessage("Each field option must be a string"),

  body("fields.*.order")
    .if(body("fields").exists())
    .notEmpty()
    .withMessage("Field order is required")
    .isInt({ min: 0 })
    .withMessage("Field order must be a non-negative integer"),
];

module.exports = {
  validateRegistrationFormCreation,
};
