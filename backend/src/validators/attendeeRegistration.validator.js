const { body } = require("express-validator");

const validateAttendeeRegistration = [
  body("eventId")
    .isMongoId()
    .withMessage("Please provide a valid event ID"),

  body("ticketCategoryId")
    .isMongoId()
    .withMessage("Please provide a valid ticket category ID"),

  body("answers")
    .isObject({ strict: true })
    .withMessage("Answers must be an object"),
];

module.exports = { validateAttendeeRegistration };