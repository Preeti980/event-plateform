const mongoose = require("mongoose");

const Event = require("../models/event.model");
const TicketCategory = require("../models/ticketCategory.model");
const AttendeeRegistration = require("../models/attendeeRegistration.model");
const LandingPage = require("../models/landingPage.model");
const RegistrationForm = require("../models/registrationForm.model");


const createEvent = async (eventData, organizationId) => {
  const { startTime, endTime } = eventData;

  // Convert HH:mm time into minutes for comparison.
  const [startHours, startMinutes] = startTime.split(":").map(Number);
  const [endHours, endMinutes] = endTime.split(":").map(Number);

  const startTimeInMinutes = startHours * 60 + startMinutes;
  const endTimeInMinutes = endHours * 60 + endMinutes;

  if (endTimeInMinutes <= startTimeInMinutes) {
    const error = new Error("Event end time must be after start time");
    error.statusCode = 400;
    throw error;
  }

  return Event.create({
    ...eventData,
    organization: organizationId,
  });
};

const getEventStats = async (eventId, organizationId) => {
  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error("Invalid event ID");
    error.statusCode = 400;
    throw error;
  }

  // Confirm the event belongs to the logged-in organization.
  const event = await Event.findOne({
    _id: eventId,
    organization: organizationId,
  }).select("_id name");

  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  const [
    totalRegistrations,
    confirmedRegistrations,
    cancelledRegistrations,
    ticketCategories,
    categoryRegistrationCounts,
  ] = await Promise.all([
    AttendeeRegistration.countDocuments({ event: eventId }),

    AttendeeRegistration.countDocuments({
      event: eventId,
      status: "confirmed",
    }),

    AttendeeRegistration.countDocuments({
      event: eventId,
      status: "cancelled",
    }),

    TicketCategory.find({ event: eventId })
      .select("name price capacity soldCount status")
      .sort({ createdAt: 1 }),

    AttendeeRegistration.aggregate([
      { $match: { event: new mongoose.Types.ObjectId(eventId) } },
      {
        $group: {
          _id: {
            ticketCategory: "$ticketCategory",
            status: "$status",
          },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  // Convert aggregate results into a lookup by category and status.
  const registrationCountMap = new Map();

  for (const item of categoryRegistrationCounts) {
    const categoryId = String(item._id.ticketCategory);
    const status = item._id.status;

    if (!registrationCountMap.has(categoryId)) {
      registrationCountMap.set(categoryId, {
        confirmed: 0,
        cancelled: 0,
      });
    }

    registrationCountMap.get(categoryId)[status] = item.count;
  }

  const categories = ticketCategories.map((category) => {
    const categoryId = String(category._id);
    const counts = registrationCountMap.get(categoryId) || {
      confirmed: 0,
      cancelled: 0,
    };

    return {
      ticketCategoryId: category._id,
      name: category.name,
      price: category.price,
      status: category.status,
      capacity: category.capacity,
      confirmedRegistrations: counts.confirmed,
      cancelledRegistrations: counts.cancelled,
      seatsRemaining: Math.max(
        0,
        category.capacity - category.soldCount
      ),
    };
  });

  const totalCapacity = ticketCategories.reduce(
    (total, category) => total + category.capacity,
    0
  );

  const totalSeatsRemaining = ticketCategories.reduce(
    (total, category) =>
      total + Math.max(0, category.capacity - category.soldCount),
    0
  );

  return {
    eventId: event._id,
    eventName: event.name,
    totalRegistrations,
    confirmedRegistrations,
    cancelledRegistrations,
    totalCapacity,
    totalSeatsRemaining,
    registrationsByTicketCategory: categories,
  };
};

const updateEvent = async (eventId, organizationId, updates) => {
  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error("Invalid event ID");
    error.statusCode = 400;
    throw error;
  }

  const allowedFields = [
    "name",
    "description",
    "category",
    "eventDate",
    "startTime",
    "endTime",
    "mode",
    "venue",
    "organizerName",
    "organizerEmail",
    "organizerPhone",
    "banner",
    "logo",
  ];

  const updateData = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(updates, field)) {
      updateData[field] = updates[field];
    }
  }

  if (Object.keys(updateData).length === 0) {
    const error = new Error("Provide at least one valid field to update");
    error.statusCode = 400;
    throw error;
  }

  // Fetch only this organization's event.
  const existingEvent = await Event.findOne({
    _id: eventId,
    organization: organizationId,
  });

  if (!existingEvent) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  // Validate the combined time values, including unchanged values.
  const startTime = updateData.startTime ?? existingEvent.startTime;
  const endTime = updateData.endTime ?? existingEvent.endTime;

  const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

  if (!timePattern.test(startTime) || !timePattern.test(endTime)) {
    const error = new Error("Time must be in HH:mm format");
    error.statusCode = 400;
    throw error;
  }

  const [startHours, startMinutes] = startTime.split(":").map(Number);
  const [endHours, endMinutes] = endTime.split(":").map(Number);

  const startInMinutes = startHours * 60 + startMinutes;
  const endInMinutes = endHours * 60 + endMinutes;

  if (endInMinutes <= startInMinutes) {
    const error = new Error("Event end time must be after start time");
    error.statusCode = 400;
    throw error;
  }

  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      organization: organizationId,
    },
    { $set: updateData },
    {
      new: true,
      runValidators: true,
    }
  );

  return updatedEvent;
};

const updateRegistrationStatus = async (
  eventId,
  organizationId,
  registrationStatus
) => {
  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error("Invalid event ID");
    error.statusCode = 400;
    throw error;
  }

  if (!["open", "closed"].includes(registrationStatus)) {
    const error = new Error(
      'Registration status must be either "open" or "closed"'
    );
    error.statusCode = 400;
    throw error;
  }

  const event = await Event.findOneAndUpdate(
    {
      _id: eventId,
      organization: organizationId,
    },
    {
      $set: { registrationStatus },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  return event;
};


const getOrganizationEvents = async (organizationId, filters = {}) => {
  const { search, status, registrationStatus } = filters;

  const query = {
    organization: organizationId,
  };

  // Filter by event lifecycle status.
  if (status) {
    if (!["draft", "published", "cancelled"].includes(status)) {
      const error = new Error("Invalid event status");
      error.statusCode = 400;
      throw error;
    }

    query.status = status;
  }

  // Filter by registration status.
  if (registrationStatus) {
    if (!["open", "closed"].includes(registrationStatus)) {
      const error = new Error("Invalid registration status");
      error.statusCode = 400;
      throw error;
    }

    query.registrationStatus = registrationStatus;
  }

  // Search event name and category.
  if (search && search.trim()) {
    const escapedSearch = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    query.$or = [
      { name: { $regex: escapedSearch, $options: "i" } },
      { category: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const events = await Event.find(query)
    .select(
      "name description category eventDate startTime endTime mode venue status registrationStatus createdAt"
    )
    .sort({ eventDate: 1, createdAt: -1 })
    .lean();

  return {
    events,
    total: events.length,
  };
};

const getOrganizationEvent = async (eventId, organizationId) => {
  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error("Invalid event ID");
    error.statusCode = 400;
    throw error;
  }

  const event = await Event.findOne({
    _id: eventId,
    organization: organizationId,
  });

  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  return event;
};


const getPublicEvent = async (eventId) => {
  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error("Invalid event ID");
    error.statusCode = 400;
    throw error;
  }

  const event = await Event.findOne({
    _id: eventId,
    status: "published",
  }).select(
    "name description category eventDate startTime endTime mode venue organizerName organizerEmail organizerPhone banner logo status registrationStatus"
  );

  if (!event) {
    const error = new Error("Published event not found");
    error.statusCode = 404;
    throw error;
  }

  return event;
};



const publishEvent = async (eventId, organizationId) => {
  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error("Invalid event ID");
    error.statusCode = 400;
    throw error;
  }

  // Verify event ownership.
  const event = await Event.findOne({
    _id: eventId,
    organization: organizationId,
  });

  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  if (event.status === "published") {
    const error = new Error("Event is already published");
    error.statusCode = 409;
    throw error;
  }

  if (event.status === "cancelled") {
    const error = new Error("Cancelled events cannot be published");
    error.statusCode = 400;
    throw error;
  }

  // Check landing page, registration form and ticket category.
  const [landingPage, registrationForm, ticketCategory] =
    await Promise.all([
      LandingPage.findOne({
        event: eventId,
        organization: organizationId,
        status: "published",
      }),

      RegistrationForm.findOne({
        event: eventId,
        organization: organizationId,
        status: "published",
      }),

      TicketCategory.findOne({
        event: eventId,
        organization: organizationId,
        status: "active",
      }),
    ]);

  // Validate publishing requirements.
  const missingRequirements = [];

  if (!landingPage) {
    missingRequirements.push("Publish the event landing page");
  }

  if (!registrationForm) {
    missingRequirements.push("Publish the registration form");
  } else if (!registrationForm.fields?.length) {
    missingRequirements.push("Add at least one registration field");
  }

  if (!ticketCategory) {
    missingRequirements.push("Create at least one active ticket category");
  }

  if (missingRequirements.length > 0) {
    const error = new Error(
      `Event cannot be published. Please complete: ${missingRequirements.join("; ")}.`
    );

    error.statusCode = 400;
    error.details = missingRequirements;
    throw error;
  }

  // All requirements passed. Publish the event.
  event.status = "published";

  await event.save();

  return event;
};


module.exports = {
  createEvent,
  getEventStats,
  updateEvent,
  updateRegistrationStatus,
    getOrganizationEvents,
    getOrganizationEvent,
      getPublicEvent,
      publishEvent,
};