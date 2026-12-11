const { validationResult } = require("express-validator");

const {
  createTicketCategory,
  getTicketCategoriesByEvent,
  updateTicketCategory,getPublicTicketCategories,
} = require("../services/ticketCategory.service");

const sendValidationErrors = (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array(),
    });
    return true;
  }

  return false;
};

const createCategory = async (req, res, next) => {
  try {
    if (sendValidationErrors(req, res)) return;

    const category = await createTicketCategory(
      req.organizationId,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Ticket category created successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await getTicketCategoriesByEvent(
      req.organizationId,
      req.params.eventId
    );

    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    if (sendValidationErrors(req, res)) return;

    const category = await updateTicketCategory(
      req.organizationId,
      req.params.ticketId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Ticket category updated successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};


const getPublicCategories = async (req, res, next) => {
  try {
    const categories = await getPublicTicketCategories(
      req.params.eventId
    );

    return res.status(200).json({
      success: true,
      message: "Public ticket categories retrieved successfully",
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCategory,
  getCategories,
  updateCategory,
  getPublicCategories,
};