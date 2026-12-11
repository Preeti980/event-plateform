const mongoose = require("mongoose");
const Event = require("../models/event.model");
const RegistrationForm = require("../models/registrationForm.model");
const TicketCategory = require("../models/ticketCategory.model");
const AttendeeRegistration = require("../models/attendeeRegistration.model");
const { sendEmail } = require("./email.service");


const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};



const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });


const sendRegistrationConfirmation = async ({
  registration,
  event,
  ticket,
  form,
  answers,
}) => {
  console.log("========== EMAIL DEBUG ==========");

  console.log(
    "Published form fields:",
    form.fields.map((field) => ({
      name: field.name,
      type: field.type,
      label: field.label,
    }))
  );

  console.log("Submitted answers:", answers);

  const emailField = form.fields.find(
    (field) => field.type === "email"
  );

  console.log("Email field found:", emailField);

  if (!emailField) {
    console.log("No email-type field found in registration form.");
    return;
  }

  const attendeeEmail = answers[emailField.name];

  console.log("Attendee email:", attendeeEmail);

  if (!attendeeEmail) {
    console.log("Email answer is missing.");
    return;
  }

  try {
    const result = await sendEmail({
      to: attendeeEmail,
      subject: `Registration Confirmed - ${event.name}`,
      text: `
Your registration is confirmed!

Event: ${event.name}
Ticket: ${ticket.name}
Price: ₹${ticket.price}
Registration ID: ${registration._id}

Thank you for choosing EventFlow!
      `,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 24px;">
          <h2>Registration Confirmed!</h2>
          <h3>${escapeHtml(event.name)}</h3>
          <p>Ticket: ${escapeHtml(ticket.name)}</p>
          <p>Price: ₹${escapeHtml(ticket.price)}</p>
          <p>Registration ID: ${escapeHtml(registration._id)}</p>
          <p>Thank you for choosing EventFlow!</p>
        </div>
      `,
    });

    console.log("Confirmation email sent:", result.messageId);
  } catch (error) {
    console.error("Email sending error:", error.message);
    throw error;
  }
};




const validateAnswers = (fields, answers) => {
  for (const field of fields) {
    const value = answers[field.name];

    // Required field validation
    if (field.required) {
      const isMissing =
        value === undefined ||
        value === null ||
        value === "" ||
        (field.type === "checkbox" &&
          (!Array.isArray(value) || value.length === 0));

      if (isMissing) {
        throw createError(`${field.label} is required`, 400);
      }
    }

    // Skip optional empty fields
    if (value === undefined || value === null || value === "") {
      continue;
    }

    // Email validation
    if (field.type === "email") {
      const validEmail =
        typeof value === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

      if (!validEmail) {
        throw createError(`${field.label} must be a valid email`, 400);
      }
    }

    // Phone validation
    if (field.type === "phone") {
      const phone = String(value).trim();
      const validPhone = /^\+?[0-9]{7,15}$/.test(phone);

      if (!validPhone) {
        throw createError(`${field.label} must be a valid phone number`, 400);
      }
    }

    // Number validation
    if (field.type === "number" && !Number.isFinite(Number(value))) {
      throw createError(`${field.label} must be a number`, 400);
    }

    // Dropdown validation
    if (
      field.type === "select" &&
      (!field.options || !field.options.includes(value))
    ) {
      throw createError(`Please select a valid option for ${field.label}`, 400);
    }

    // Radio validation
    if (
      field.type === "radio" &&
      (!field.options || !field.options.includes(value))
    ) {
      throw createError(`Please select a valid option for ${field.label}`, 400);
    }

    // Checkbox validation: multiple selected options
    if (field.type === "checkbox") {
      if (!Array.isArray(value)) {
        throw createError(`${field.label} must contain selected options`, 400);
      }

      const invalidOption = value.some(
        (option) => !field.options?.includes(option)
      );

      if (invalidOption) {
        throw createError(`Invalid selection for ${field.label}`, 400);
      }
    }

    // Text validation
    if (
      ["text", "email", "textarea", "date", "phone"].includes(field.type) &&
      typeof value !== "string"
    ) {
      throw createError(`${field.label} must be text`, 400);
    }
  }

  // Reject unknown fields
  const allowedNames = new Set(fields.map((field) => field.name));

  for (const answerName of Object.keys(answers)) {
    if (!allowedNames.has(answerName)) {
      throw createError(`Unknown form field: ${answerName}`, 400);
    }
  }
};



const createAttendeeRegistration = async ({
  eventId,
  ticketCategoryId,
  answers,
}) => {
  if (
    !mongoose.isValidObjectId(eventId) ||
    !mongoose.isValidObjectId(ticketCategoryId)
  ) {
    throw createError("Invalid event or ticket category ID", 400);
  }

  const event = await Event.findById(eventId);

  if (!event) {
    throw createError("Event not found", 404);
  }
// Prevent new attendee registrations when the organizer has closed registration.
  if (event.registrationStatus === "closed") {
    throw createError("Registrations for this event are closed", 400);
  }
  const form = await RegistrationForm.findOne({
    event: eventId,
    status: "published",
  });

  if (!form) {
    throw createError("Registration form is not published", 404);
  }

  validateAnswers(form.fields, answers);

  const ticket = await TicketCategory.findOne({
    _id: ticketCategoryId,
    event: eventId,
    status: "active",
  });

  if (!ticket) {
    throw createError("Active ticket category not found for this event", 404);
  }

  const now = new Date();

  if (ticket.salesStart && now < ticket.salesStart) {
    throw createError("Ticket sales have not started", 400);
  }

  if (ticket.salesEnd && now > ticket.salesEnd) {
    throw createError("Ticket sales have ended", 400);
  }

  const updatedTicket = await TicketCategory.findOneAndUpdate(
    {
      _id: ticketCategoryId,
      event: eventId,
      status: "active",
      $expr: { $lt: ["$soldCount", "$capacity"] },
    },
    { $inc: { soldCount: 1 } },
    { new: true }
  );

  if (!updatedTicket) {
    throw createError("This ticket category is sold out", 409);
  }

  
  let registration;

  try {
    registration = await AttendeeRegistration.create({
      organization: event.organization,
      event: eventId,
      ticketCategory: ticketCategoryId,
      answers,
    });
  } catch (error) {
    // Roll back ticket capacity only if registration creation fails.
    await TicketCategory.updateOne(
      { _id: ticketCategoryId },
      { $inc: { soldCount: -1 } }
    );

    throw error;
  }

  // Email failure must never undo a successful registration.
  try {
    await sendRegistrationConfirmation({
      registration,
      event,
      ticket,
      form,
      answers,
    });
  } catch (emailError) {
    console.error(
      "Attendee confirmation email failed:",
      emailError.message
    );
  }

  return registration;

};

const buildRegistrationFilter = (eventId, organizationId, query = {}) => {
  const filter = {
    event: eventId,
    organization: organizationId,
  };

  const { search, ticketCategoryId, status, checkedIn, from, to } = query;

  if (ticketCategoryId) {
    if (!mongoose.isValidObjectId(ticketCategoryId)) {
      throw createError("Invalid ticket category ID", 400);
    }

    filter.ticketCategory = ticketCategoryId;
  }

  if (status) {
    if (!["confirmed", "cancelled"].includes(status)) {
      throw createError("Status must be confirmed or cancelled", 400);
    }

    filter.status = status;
  }

  if (checkedIn !== undefined) {
    if (!["true", "false"].includes(checkedIn)) {
      throw createError("checkedIn must be true or false", 400);
    }

    filter.checkedIn = checkedIn === "true";
  }

  if (from || to) {
    filter.createdAt = {};

    if (from) {
      const fromDate = new Date(from);

      if (Number.isNaN(fromDate.getTime())) {
        throw createError("Invalid from date", 400);
      }

      filter.createdAt.$gte = fromDate;
    }

    if (to) {
      const toDate = new Date(to);

      if (Number.isNaN(toDate.getTime())) {
        throw createError("Invalid to date", 400);
      }

      // Include the entire "to" calendar date.
      toDate.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = toDate;
    }

    if (
      filter.createdAt.$gte &&
      filter.createdAt.$lte &&
      filter.createdAt.$gte > filter.createdAt.$lte
    ) {
      throw createError("'from' date must be before or equal to 'to' date", 400);
    }
  }

  if (search && search.trim()) {
    const searchRegex = new RegExp(
      search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );

    filter.$or = [
      { "answers.fullName": searchRegex },
      { "answers.email": searchRegex },
      { "answers.phone": searchRegex },
    ];
  }

  return filter;
};


const checkInAttendee = async (registrationId, organizationId) => {
  if (!mongoose.isValidObjectId(registrationId)) {
    throw createError("Invalid registration ID", 400);
  }

  const registration = await AttendeeRegistration.findOne({
    _id: registrationId,
    organization: organizationId,
  });

  if (!registration) {
    throw createError("Registration not found", 404);
  }

  if (registration.status !== "confirmed") {
    throw createError("Only confirmed registrations can be checked in", 400);
  }

  if (registration.checkedIn === true) {
    throw createError("Attendee has already been checked in", 409);
  }

  // Match false or a missing checkedIn field, but never true.
  const updatedRegistration = await AttendeeRegistration.findOneAndUpdate(
    {
      _id: registrationId,
      organization: organizationId,
      status: "confirmed",
      checkedIn: { $ne: true },
    },
    {
      $set: {
        checkedIn: true,
        checkedInAt: new Date(),
      },
    },
    { new: true }
  ).populate("ticketCategory", "name price");

  if (!updatedRegistration) {
    // Re-check the current database state to return the accurate reason.
    const currentRegistration = await AttendeeRegistration.findOne({
      _id: registrationId,
      organization: organizationId,
    });

    if (!currentRegistration) {
      throw createError("Registration not found", 404);
    }

    if (currentRegistration.checkedIn === true) {
      throw createError("Attendee has already been checked in", 409);
    }

    throw createError("Unable to check in attendee; please try again", 409);
  }

  return updatedRegistration;
};

const cancelAttendeeRegistration = async (registrationId, organizationId) => {
  if (!mongoose.isValidObjectId(registrationId)) {
    throw createError("Invalid registration ID", 400);
  }

  // Only the owning organization can cancel its registration.
  const registration = await AttendeeRegistration.findOne({
    _id: registrationId,
    organization: organizationId,
  });

  if (!registration) {
    throw createError("Registration not found", 404);
  }

  if (registration.status !== "confirmed") {
    throw createError("Only confirmed registrations can be cancelled", 400);
  }

  // Conditional update prevents a registration being cancelled twice.
  const cancelledRegistration =
    await AttendeeRegistration.findOneAndUpdate(
      {
        _id: registrationId,
        organization: organizationId,
        status: "confirmed",
      },
      {
        $set: { status: "cancelled" },
      },
      { new: true }
    );

  if (!cancelledRegistration) {
    throw createError(
      "Registration is already cancelled or cannot be cancelled",
      409
    );
  }

  // Release the ticket capacity after cancellation succeeds.
  await TicketCategory.updateOne(
    { _id: registration.ticketCategory, event: registration.event },
    { $inc: { soldCount: -1 } }
  );

  return cancelledRegistration;
};


const getEventAttendeeRegistrations = async (
  eventId,
  organizationId,
  query = {}
) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw createError("Invalid event ID", 400);
  }

  const event = await Event.findOne({
    _id: eventId,
    organization: organizationId,
  });

  if (!event) {
    throw createError("Event not found", 404);
  }

  const filter = buildRegistrationFilter(eventId, organizationId, query);

  return AttendeeRegistration.find(filter)
    .populate("ticketCategory", "name price")
    .sort({ createdAt: -1 })
    .lean();
};

const getEventRegistrationsForExport = async (
  eventId,
  organizationId,
  query = {}
) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw createError("Invalid event ID", 400);
  }

  const event = await Event.findOne({
    _id: eventId,
    organization: organizationId,
  });

  if (!event) {
    throw createError("Event not found", 404);
  }

  const filter = buildRegistrationFilter(eventId, organizationId, query);

  return AttendeeRegistration.find(filter)
    .populate("ticketCategory", "name price")
    .sort({ createdAt: -1 })
    .lean();
};
module.exports = {
  createAttendeeRegistration,
  getEventAttendeeRegistrations,
  checkInAttendee,
  cancelAttendeeRegistration,
  getEventRegistrationsForExport,

};