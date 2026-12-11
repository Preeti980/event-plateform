
const {
  createLandingPage, getLandingPageByEventId,
  updateLandingPage,getPublishedLandingPage,
} = require("../services/landingPage.service");



const create = async (req, res, next) => {
  try {
    const landingPage = await createLandingPage(
      req.organizationId,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Landing page created successfully",
      data: landingPage,
    });
  } catch (error) {
    next(error);
  }
};

const getByEventId = async (req, res, next) => {
  try {
    const landingPage = await getLandingPageByEventId(
      req.organizationId,
      req.params.eventId
    );

    return res.status(200).json({
      success: true,
      message: "Landing page retrieved successfully",
      data: landingPage,
    });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const landingPage = await updateLandingPage(
      req.organizationId,
      req.params.eventId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Landing page updated successfully",
      data: landingPage,
    });
  } catch (error) {
    next(error);
  }
};

const getPublished = async (req, res, next) => {
  try {
    const landingPage = await getPublishedLandingPage(req.params.eventId);

    return res.status(200).json({
      success: true,
      message: "Published landing page retrieved successfully",
      data: landingPage,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  create,
  getByEventId,
  update,
  getPublished,
};
