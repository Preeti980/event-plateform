const { body } = require("express-validator");

const validateLandingPageUpdate = [
  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Landing page title cannot be empty")
    .isLength({ max: 150 })
    .withMessage("Landing page title cannot exceed 150 characters"),

  body("template")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Template cannot be empty"),

  body("sections")
    .optional()
    .isArray()
    .withMessage("Sections must be an array"),

  body("sections.*.type")
    .if(body("sections").exists())
    .notEmpty()
    .withMessage("Section type is required")
    .isIn(["heading", "paragraph", "image", "agenda", "speakers", "custom"])
    .withMessage("Invalid section type"),

  body("sections.*.content")
    .optional()
    .isObject()
    .withMessage("Section content must be an object"),

  body("sections.*.order")
    .if(body("sections").exists())
    .notEmpty()
    .withMessage("Section order is required")
    .isInt({ min: 0 })
    .withMessage("Section order must be a non-negative integer"),

  body("theme")
    .optional()
    .isObject()
    .withMessage("Theme must be an object"),

  body("theme.primaryColor")
    .optional()
    .isString()
    .withMessage("Primary color must be a string"),

  body("theme.backgroundColor")
    .optional()
    .isString()
    .withMessage("Background color must be a string"),

  body("theme.fontFamily")
    .optional()
    .isString()
    .withMessage("Font family must be a string"),

  body("status")
    .optional()
    .isIn(["draft", "published"])
    .withMessage("Status must be draft or published"),
];

module.exports = {
  validateLandingPageUpdate,
};