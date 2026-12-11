
import api from "./api";

// Get published event details.
export const getPublicEvent = async (eventId) => {
  const response = await api.get(
    `/events/public/${eventId}`
  );

  return response.data.data;
};

// Get available ticket categories for an event.
export const getPublicTicketCategories = async (eventId) => {
  const response = await api.get(
    `/ticket-categories/public/event/${eventId}`
  );

  return response.data.data;
};
