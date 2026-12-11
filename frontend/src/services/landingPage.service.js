
import api from "./api";

export const createLandingPage = async (pageData) => {
  const response = await api.post("/landing-pages", pageData);
  return response.data;
};

export const getLandingPageByEventId = async (eventId) => {
  const response = await api.get(`/landing-pages/${eventId}`, {
    params: { _t: Date.now() },
    headers: {
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
    },
  });

  return response.data;
};

export const updateLandingPage = async (eventId, updates) => {
  const response = await api.patch(
    `/landing-pages/${eventId}`,
    updates
  );

  return response.data;
};

export const getPublishedLandingPage = async (eventId) => {
  const response = await api.get(
    `/landing-pages/public/${eventId}`
  );

  return response.data;
};
