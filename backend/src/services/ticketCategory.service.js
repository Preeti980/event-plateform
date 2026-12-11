const Event = require("../models/event.model");
const TicketCategory = require("../models/ticketCategory.model");

const createTicketCategory = async (organizationId, data) => {
  const event = await Event.findOne({
    _id: data.eventId,
    organization: organizationId,
  });

  if (!event) {
    const error = new Error("Event not found or you do not have access to it");
    error.statusCode = 404;
    throw error;
  }

  const duplicate = await TicketCategory.findOne({
    event: data.eventId,
    name: data.name.trim(),
  });

  if (duplicate) {
    const error = new Error("A ticket category with this name already exists for this event");
    error.statusCode = 409;
    throw error;
  }

  if (
    data.salesStart &&
    data.salesEnd &&
    new Date(data.salesStart) >= new Date(data.salesEnd)
  ) {
    const error = new Error("Sales end must be after sales start");
    error.statusCode = 400;
    throw error;
  }

  return TicketCategory.create({
    organization: organizationId,
    event: data.eventId,
    name: data.name,
    description: data.description,
    price: data.price,
    capacity: data.capacity,
    salesStart: data.salesStart,
    salesEnd: data.salesEnd,
  });
};

const getTicketCategoriesByEvent = async (organizationId, eventId) => {
  const event = await Event.findOne({
    _id: eventId,
    organization: organizationId,
  });

  if (!event) {
    const error = new Error("Event not found or you do not have access to it");
    error.statusCode = 404;
    throw error;
  }

  return TicketCategory.find({
    event: eventId,
    organization: organizationId,
  }).sort({ createdAt: 1 });
};

const updateTicketCategory = async (organizationId, ticketId, data) => {
  const ticket = await TicketCategory.findOne({
    _id: ticketId,
    organization: organizationId,
  });

  if (!ticket) {
    const error = new Error("Ticket category not found");
    error.statusCode = 404;
    throw error;
  }

  if (
    data.capacity !== undefined &&
    data.capacity < ticket.soldCount
  ) {
    const error = new Error(
      `Capacity cannot be less than already sold tickets (${ticket.soldCount})`
    );
    error.statusCode = 400;
    throw error;
  }

  const nextSalesStart =
    data.salesStart !== undefined ? data.salesStart : ticket.salesStart;
  const nextSalesEnd =
    data.salesEnd !== undefined ? data.salesEnd : ticket.salesEnd;

  if (
    nextSalesStart &&
    nextSalesEnd &&
    new Date(nextSalesStart) >= new Date(nextSalesEnd)
  ) {
    const error = new Error("Sales end must be after sales start");
    error.statusCode = 400;
    throw error;
  }

  const allowedFields = [
    "name",
    "description",
    "price",
    "capacity",
    "salesStart",
    "salesEnd",
    "status",
  ];

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      ticket[field] = data[field];
    }
  }

  await ticket.save();
  return ticket;
};


const getPublicTicketCategories = async (eventId) => {
  const mongoose = require("mongoose");

  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error("Invalid event ID");
    error.statusCode = 400;
    throw error;
  }

  const event = await Event.findOne({
    _id: eventId,
    status: "published",
  });

  if (!event) {
    const error = new Error("Published event not found");
    error.statusCode = 404;
    throw error;
  }

  const now = new Date();

  return TicketCategory.find({
    event: eventId,
    status: "active",
    $and: [
      {
        $or: [
          { salesStart: null },
          { salesStart: { $exists: false } },
          { salesStart: { $lte: now } },
        ],
      },
      {
        $or: [
          { salesEnd: null },
          { salesEnd: { $exists: false } },
          { salesEnd: { $gt: now } },
        ],
      },
    ],
    $expr: {
      $lt: ["$soldCount", "$capacity"],
    },
  })
    .select("name description price capacity soldCount salesStart salesEnd status")
    .sort({ createdAt: 1 })
    .lean();
};

module.exports = {
  createTicketCategory,
  getTicketCategoriesByEvent,
  updateTicketCategory,
  getPublicTicketCategories,
};