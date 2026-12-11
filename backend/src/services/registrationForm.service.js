
const Event = require("../models/event.model");
const RegistrationForm = require("../models/registrationForm.model");

const createRegistrationForm = async (organizationId, data) => {
  const { eventId, title, fields } = data;

  const event = await Event.findOne({
    _id: eventId,
    organization: organizationId,
  });

  if (!event) {
    const error = new Error(
      "Event not found or you do not have access to it"
    );
    error.statusCode = 404;
    throw error;
  }

  const existingForm = await RegistrationForm.findOne({
    event: eventId,
  });

  if (existingForm) {
    const error = new Error(
      "A registration form already exists for this event"
    );
    error.statusCode = 409;
    throw error;
  }

  return RegistrationForm.create({
    organization: organizationId,
    event: eventId,
    title,
    fields,
  });
};

const getRegistrationForm = async (organizationId, eventId) => {
  const event = await Event.findOne({
    _id: eventId,
    organization: organizationId,
  });

  if (!event) {
    const error = new Error(
      "Event not found or you do not have access to it"
    );
    error.statusCode = 404;
    throw error;
  }

  const form = await RegistrationForm.findOne({
    event: eventId,
    organization: organizationId,
  });

  if (!form) {
    const error = new Error("Registration form not found");
    error.statusCode = 404;
    throw error;
  }

  return form;
};

const updateRegistrationForm = async (organizationId, eventId, data) => {
  
   // Validate request data first
  if (!data || !Array.isArray(data.fields)) {
    const error = new Error(
      "Request body must contain a fields array"
    );
    error.statusCode = 400;
    throw error;
  }
  const form = await getRegistrationForm(organizationId, eventId);

  if (form.status === "published") {
    const error = new Error("Published forms cannot be edited");
    error.statusCode = 409;
    throw error;
  }

  if (data.title !== undefined) form.title = data.title;
  if (data.fields !== undefined) form.fields = data.fields;

  await form.save();
  return form;
};

// Update only options of an already published registration form.
const updatePublishedFormOptions = async (
  organizationId,
  eventId,
  data
) => {
  const form = await getRegistrationForm(organizationId, eventId);

  if (form.status !== "published") {
    const error = new Error(
      "This operation is only available for published forms"
    );
    error.statusCode = 409;
    throw error;
  }

  if (!Array.isArray(data.fields) || data.fields.length === 0) {
    const error = new Error(
      "Please provide at least one field to update"
    );
    error.statusCode = 400;
    throw error;
  }

  const allowedTypes = ["select", "radio", "checkbox"];
  const updatedNames = new Set();

  for (const item of data.fields) {
    if (!item.name || typeof item.name !== "string") {
      const error = new Error("Every field must have a valid field name");
      error.statusCode = 400;
      throw error;
    }

    if (updatedNames.has(item.name)) {
      const error = new Error(
        `Duplicate field name "${item.name}" in request`
      );
      error.statusCode = 400;
      throw error;
    }

    updatedNames.add(item.name);

    const existingField = form.fields.find(
      (field) => field.name === item.name
    );

    if (!existingField) {
      const error = new Error(
        `Field "${item.name}" does not exist in this form`
      );
      error.statusCode = 404;
      throw error;
    }

    if (!allowedTypes.includes(existingField.type)) {
      const error = new Error(
        `Options cannot be updated for field "${item.name}"`
      );
      error.statusCode = 400;
      throw error;
    }

    if (!Array.isArray(item.options)) {
      const error = new Error(
        `Options must be an array for "${item.name}"`
      );
      error.statusCode = 400;
      throw error;
    }

    const options = item.options.map((option) =>
      typeof option === "string" ? option.trim() : ""
    );

    if (
      options.length < 2 ||
      options.some((option) => !option)
    ) {
      const error = new Error(
        `Add at least two non-empty options to "${item.name}"`
      );
      error.statusCode = 400;
      throw error;
    }

    const normalizedOptions = options.map((option) =>
      option.toLowerCase()
    );

    if (new Set(normalizedOptions).size !== options.length) {
      const error = new Error(
        `Duplicate options are not allowed in "${item.name}"`
      );
      error.statusCode = 400;
      throw error;
    }

    // Change only the options array.
    existingField.options = options;
  }

  // Keep the form published.
  await form.save();

  return form;
};

const publishRegistrationForm = async (organizationId, eventId) => {
  const form = await getRegistrationForm(organizationId, eventId);

  form.status = "published";
  await form.save();

  return form;
};

const getPublicRegistrationForm = async (eventId) => {
  const form = await RegistrationForm.findOne({
    event: eventId,
    status: "published",
  });

  if (!form) {
    const error = new Error("Published registration form not found");
    error.statusCode = 404;
    throw error;
  }

  return form;
};

module.exports = {
  createRegistrationForm,
  getRegistrationForm,
  updateRegistrationForm,
  updatePublishedFormOptions,
  publishRegistrationForm,
  getPublicRegistrationForm,
};
