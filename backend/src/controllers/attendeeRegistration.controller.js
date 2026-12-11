const { validationResult } = require("express-validator");
const {
  createAttendeeRegistration,
  getEventAttendeeRegistrations,
  getEventRegistrationsForExport,
  checkInAttendee,
  cancelAttendeeRegistration,
} = require("../services/attendeeRegistration.service");

const createRegistration = async (req, res, next) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const registration = await createAttendeeRegistration(req.body);

    return res.status(201).json({
      success: true,
      message: "Registration completed successfully",
      data: registration,
    });
  } catch (error) {
    next(error);
  }
};

const getEventRegistrations = async (req, res, next) => {
  try {
    const registrations = await getEventAttendeeRegistrations(
      req.params.eventId,
      req.organizationId,
      req.query,
    );

    return res.status(200).json({
      success: true,
      message: "Event registrations retrieved successfully",
      count: registrations.length,
      data: registrations,
    });
  } catch (error) {
    next(error);
  }
};

const checkInRegistration = async (req, res, next) => {
  try {
    const registration = await checkInAttendee(
      req.params.registrationId,
      req.organizationId,
    );

    return res.status(200).json({
      success: true,
      message: "Attendee checked in successfully",
      data: registration,
    });
  } catch (error) {
    next(error);
  }
};

const cancelRegistration = async (req, res, next) => {
  try {
    const registration = await cancelAttendeeRegistration(
      req.params.registrationId,
      req.organizationId,
    );

    return res.status(200).json({
      success: true,
      message: "Registration cancelled successfully",
      data: registration,
    });
  } catch (error) {
    next(error);
  }
};
const exportEventRegistrations = async (req, res, next) => {
  try {
    const registrations = await getEventRegistrationsForExport(
      req.params.eventId,
      req.organizationId,
      req.query,
    );

    // Include all dynamic answer fields found across the registrations.
    const answerFields = [
      ...new Set(
        registrations.flatMap((registration) =>
          Object.keys(registration.answers || {}),
        ),
      ),
    ];

    const headers = [
      "Registration ID",
      "Ticket Category",
      "Ticket Price",
      "Status",
      "Checked In",
      "Checked In At",
      "Registered At",
      ...answerFields,
    ];

    const escapeCsv = (value) => {
      if (value === null || value === undefined) return "";

      const text = value instanceof Date ? value.toISOString() : String(value);

      // Escape quotes and wrap values containing CSV special characters.
      return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };

    const rows = registrations.map((registration) => [
      registration._id,
      registration.ticketCategory?.name || "",
      registration.ticketCategory?.price ?? "",
      registration.status,
      registration.checkedIn ? "Yes" : "No",
      registration.checkedInAt || "",
      registration.createdAt || "",
      ...answerFields.map((field) => registration.answers?.[field] ?? ""),
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\r\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="event-${req.params.eventId}-registrations.csv"`,
    );

    // UTF-8 BOM helps spreadsheet applications display text correctly.
    return res.status(200).send("\uFEFF" + csv);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRegistration,
  getEventRegistrations,
  exportEventRegistrations,
  checkInRegistration,
  cancelRegistration,
};
