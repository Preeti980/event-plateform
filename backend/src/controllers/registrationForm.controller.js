
const { validationResult } = require("express-validator");

const {
  createRegistrationForm,
  getRegistrationForm,
  updateRegistrationForm,
  updatePublishedFormOptions,
  publishRegistrationForm,
  getPublicRegistrationForm,
} = require("../services/registrationForm.service");

const sendValidationErrors = (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array(),
    });
    return true;
  }

  return false;
};

const createForm = async (req, res, next) => {
  try {
    if (sendValidationErrors(req, res)) return;

    const form = await createRegistrationForm(
      req.organizationId,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Registration form created successfully",
      data: form,
    });
  } catch (error) {
    next(error);
  }
};

const getForm = async (req, res, next) => {
  try {
    const form = await getRegistrationForm(
      req.organizationId,
      req.params.eventId
    );

    return res.status(200).json({
      success: true,
      data: form,
    });
  } catch (error) {
    next(error);
  }
};

const updateForm = async (req, res, next) => {
  try {
    if (sendValidationErrors(req, res)) return;

    const form = await updateRegistrationForm(
      req.organizationId,
      req.params.eventId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Registration form updated successfully",
      data: form,
    });
  } catch (error) {
    next(error);
  }
};

// Update only choice options on an existing published form.
const updatePublishedOptions = async (req, res, next) => {
  try {
    console.log("PARAMS:", req.params);
    console.log("BODY:", req.body);
    console.log("ORGANIZATION ID:", req.organizationId);

    const form = await updatePublishedFormOptions(
      req.organizationId,
      req.params.eventId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Published registration form options updated successfully",
      data: form,
    });
  } catch (error) {
    next(error);
  }
};

const publishForm = async (req, res, next) => {
  try {
    const form = await publishRegistrationForm(
      req.organizationId,
      req.params.eventId
    );

    return res.status(200).json({
      success: true,
      message: "Registration form published successfully",
      data: form,
    });
  } catch (error) {
    next(error);
  }
};

const getPublicForm = async (req, res, next) => {
  try {
    const form = await getPublicRegistrationForm(req.params.eventId);

    return res.status(200).json({
      success: true,
      data: form,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createForm,
  getForm,
  updateForm,
  updatePublishedOptions,
  publishForm,
  getPublicForm,
};
