
import api from "./api";

// Get all ticket categories for a selected event
export const getTicketCategories = async (eventId) => {
  const response = await api.get(
    `/ticket-categories/event/${eventId}`
  );

  return response.data.data;
};

// Create a new ticket category
export const createTicketCategory = async (categoryData) => {
  const response = await api.post(
    "/ticket-categories",
    categoryData
  );

  return response.data.data;
};

// Update an existing ticket category
export const updateTicketCategory = async (
  ticketId,
  updates
) => {
  const response = await api.patch(
    `/ticket-categories/${ticketId}`,
    updates
  );

  return response.data.data;
};
