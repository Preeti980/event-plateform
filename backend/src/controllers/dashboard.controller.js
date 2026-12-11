const {
  getDashboardStats,
} = require("../services/dashboard.service");

const getStats = async (req, res, next) => {
  try {
    const stats = await getDashboardStats(
      req.organizationId
    );

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics retrieved successfully",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStats,
};