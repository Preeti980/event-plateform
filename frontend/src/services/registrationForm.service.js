
import api from "./api";

// Create a registration form for an event
export const createRegistrationForm = async (formData) => {
  const response = await api.post(
    "/registration-forms",
    formData
  );

  return response.data.data;
};

// Get an existing registration form
export const getRegistrationForm = async (eventId) => {
  const response = await api.get(
    `/registration-forms/${eventId}`
  );

  return response.data.data;
};

// Update a draft registration form

export const updateRegistrationForm = async (eventId, formData) => {
  const response = await api.patch(
    `/registration-forms/${eventId}`,
    {
      ...formData,
      eventId,
    }
  );

  return response.data.data;
};


// Publish a registration form
export const publishRegistrationForm = async (eventId) => {
  const response = await api.patch(
    `/registration-forms/${eventId}/publish`
  );

  return response.data.data;
};

// Get a published form (public API)
export const getPublicRegistrationForm = async (eventId) => {
  const response = await api.get(
    `/registration-forms/public/${eventId}`
  );

  return response.data.data;
};
