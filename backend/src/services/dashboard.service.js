const Event = require("../models/event.model");

const getDashboardStats = async (organizationId) => {
  // Get the start of today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Run dashboard queries in parallel
  const [
    totalEvents,
    totalActiveEvents,
    upcomingEvents,
    pastEvents,
  ] = await Promise.all([
    // Total events created by this organization
    Event.countDocuments({
      organization: organizationId,
    }),

    // Published events
    Event.countDocuments({
      organization: organizationId,
      status: "published",
    }),

    // Events scheduled for today or later
    Event.countDocuments({
      organization: organizationId,
      eventDate: { $gte: today },
    }),

    // Events scheduled before today
    Event.countDocuments({
      organization: organizationId,
      eventDate: { $lt: today },
    }),
  ]);

  return {
    totalEvents,
    totalActiveEvents,
    upcomingEvents,
    pastEvents,
  };
};

module.exports = {
  getDashboardStats,
};