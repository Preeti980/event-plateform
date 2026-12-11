const bcrypt = require("bcryptjs");
const Organization = require("../models/organization.model");

const registerOrganization = async (organizationData) => {
  const { email, password } = organizationData;

  // 1. Check if organization already exists
  const existingOrganization = await Organization.findOne({ email });

  if (existingOrganization) {
    const error = new Error("Email is already registered");
    error.statusCode = 409;
    throw error;
  }

  // 2. Hash the password
  const saltRounds = 10;

  const hashedPassword = await bcrypt.hash(password, saltRounds);

  // 3. Create organization
  const organization = await Organization.create({
    ...organizationData,
    password: hashedPassword,
  });

  // 4. Return organization without password
  const organizationObject = organization.toObject();

  delete organizationObject.password;

  return organizationObject;
};

const getOrganizationProfile = async (organizationId) => {
  const organization = await Organization.findById(organizationId);

  if (!organization) {
    const error = new Error("Organization not found");
    error.statusCode = 404;
    throw error;
  }

  return organization;
};

module.exports = {
  registerOrganization,
  getOrganizationProfile,
};