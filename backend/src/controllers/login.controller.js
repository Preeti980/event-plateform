const {
  loginOrganization,
} = require("../services/login.service");

const login = async (req, res, next) => {
  try {
    const result = await loginOrganization(req.body);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
};