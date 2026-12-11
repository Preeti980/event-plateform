
import api from "./api";

// Remove empty filters but preserve valid false values.
const cleanFilters = (filters = {}) => {
  return Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) =>
        value !== null &&
        value !== undefined &&
        String(value).trim() !== ""
    )
  );
};

// Get registrations for a selected event.
export const getRegistrations = async (eventId, filters = {}) => {
  const response = await api.get(
    `/attendee-registrations/event/${eventId}`,
    {
      params: cleanFilters(filters),
    }
  );

  return response.data.data;
};

// Submit a public attendee registration.
export const createAttendeeRegistration = async (registrationData) => {
  const response = await api.post(
    "/attendee-registrations",
    registrationData
  );

  return response.data.data;
};

// Check in an attendee.
export const checkInAttendee = async (registrationId) => {
  const response = await api.patch(
    `/attendee-registrations/${registrationId}/check-in`
  );

  return response.data.data;
};

// Cancel an attendee registration.
export const cancelRegistration = async (registrationId) => {
  const response = await api.patch(
    `/attendee-registrations/${registrationId}/cancel`
  );

  return response.data.data;
};

// Export filtered registrations as CSV.
export const exportRegistrations = async (eventId, filters = {}) => {
  const response = await api.get(
    `/attendee-registrations/event/${eventId}/export`,
    {
      params: cleanFilters(filters),
      responseType: "blob",
    }
  );

  return response.data;
};
