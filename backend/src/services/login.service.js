const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Organization = require("../models/organization.model");

const loginOrganization = async ({ email, password }) => {
  // 1. Find organization by email
  const organization = await Organization.findOne({ email }).select(
    "+password"
  );

  if (!organization) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // 2. Check if organization is active
  if (!organization.isActive) {
    const error = new Error("Your organization account is inactive");
    error.statusCode = 403;
    throw error;
  }

  // 3. Compare entered password with stored hash
  const isPasswordValid = await bcrypt.compare(
    password,
    organization.password
  );

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // 4. Generate JWT token
  const token = jwt.sign(
    {
      organizationId: organization._id.toString(),
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    }
  );

  // 5. Prepare organization data without password
  const organizationData = organization.toObject();

  delete organizationData.password;

  return {
    token,
    organization: organizationData,
  };
};



module.exports = {
  loginOrganization,
};