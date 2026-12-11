const {
  registerOrganization,
  getOrganizationProfile,
} = require("../services/organization.service");

const register = async (req, res, next) => {
  try {
    const organization = await registerOrganization(req.body);

    return res.status(201).json({
      success: true,
      message: "Organization registered successfully",
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const organization = await getOrganizationProfile(
      req.organizationId
    );

    return res.status(200).json({
      success: true,
      message: "Organization profile retrieved successfully",
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  getProfile,
};