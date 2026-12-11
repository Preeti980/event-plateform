
const LandingPage = require("../models/landingPage.model");
const Event = require("../models/event.model");

const createLandingPage = async (organizationId, pageData) => {
  const { eventId, ...landingPageData } = pageData;

  // Verify that the event belongs to the authenticated organization
  const event = await Event.findOne({
    _id: eventId,
    organization: organizationId,
  });

  if (!event) {
    const error = new Error(
      "Event not found or you do not have permission to access it"
    );
    error.statusCode = 404;
    throw error;
  }

  // Check whether this event already has a landing page
  const existingLandingPage = await LandingPage.findOne({
    event: eventId,
  });

  if (existingLandingPage) {
    const error = new Error(
      "A landing page already exists for this event"
    );
    error.statusCode = 409;
    throw error;
  }

  // Create the landing page
  const landingPage = await LandingPage.create({
    ...landingPageData,
    organization: organizationId,
    event: eventId,
  });

  return landingPage;
};

const getLandingPageByEventId = async (organizationId, eventId) => {
  const landingPage = await LandingPage.findOne({
    organization: organizationId,
    event: eventId,
  });

  if (!landingPage) {
    const error = new Error("Landing page not found");
    error.statusCode = 404;
    throw error;
  }

  return landingPage;
};

const updateLandingPage = async (organizationId, eventId, updates) => {
  const landingPage = await LandingPage.findOne({
    organization: organizationId,
    event: eventId,
  });

  if (!landingPage) {
    const error = new Error("Landing page not found");
    error.statusCode = 404;
    throw error;
  }

  const allowedFields = ["title", "template", "sections", "theme", "status"];

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      landingPage[field] = updates[field];
    }
  }

  await landingPage.save();

  return landingPage;
};

const getPublishedLandingPage = async (eventId) => {
  const landingPage = await LandingPage.findOne({
    event: eventId,
    status: "published",
  });

  if (!landingPage) {
    const error = new Error("Published landing page not found");
    error.statusCode = 404;
    throw error;
  }

  return landingPage;
};

module.exports = {
  createLandingPage,
  getLandingPageByEventId,
  updateLandingPage,
  getPublishedLandingPage,
};
