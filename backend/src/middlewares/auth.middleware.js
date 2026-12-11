const jwt = require("jsonwebtoken");

const authenticateOrganization = (req, res, next) => {
  try {
    // 1. Get authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required",
      });
    }

    // 2. Extract token
    const token = authHeader.split(" ")[1];

    // 3. Verify token
    const decodedToken = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // 4. Attach organization ID to request
    req.organizationId = decodedToken.organizationId;

    // 5. Continue to the next middleware or controller
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
};

module.exports = authenticateOrganization;