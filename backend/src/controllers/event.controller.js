const {
  createEvent,
  getEventStats,updateEvent, updateRegistrationStatus,  getOrganizationEvents,
 getOrganizationEvent, 
  getPublicEvent,publishEvent,
} = require("../services/event.service");

const create = async (req, res, next) => {
  try {
    const event = await createEvent(req.body, req.organizationId);

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const stats = await getEventStats(
      req.params.eventId,
      req.organizationId
    );

    return res.status(200).json({
      success: true,
      message: "Event statistics retrieved successfully",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const event = await updateEvent(
      req.params.eventId,
      req.organizationId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

const updateRegistration = async (req, res, next) => {
  try {
    const event = await updateRegistrationStatus(
      req.params.eventId,
      req.organizationId,
      req.body.registrationStatus
    );

    return res.status(200).json({
      success: true,
      message: `Event registrations ${event.registrationStatus} successfully`,
      data: {
        eventId: event._id,
        registrationStatus: event.registrationStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};


const getAll = async (req, res, next) => {
  try {
    const result = await getOrganizationEvents(
      req.organizationId,
      req.query
    );

    return res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const event = await getOrganizationEvent(
      req.params.eventId,
      req.organizationId
    );

    return res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};
   

const getPublic = async (req, res, next) => {
  try {
    const event = await getPublicEvent(req.params.eventId);

    return res.status(200).json({
      success: true,
      message: "Public event retrieved successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};


const publish = async (req, res, next) => {
  try {
    const event = await publishEvent(
      req.params.eventId,
      req.organizationId
    );

    return res.status(200).json({
      success: true,
      message: "Event published successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  create,
  getStats,
  update,
  updateRegistration,
getAll,
 getOne,
  getPublic,
  publish,
};