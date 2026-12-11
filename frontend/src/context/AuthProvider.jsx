
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import AuthContext from "./AuthContext";
import api from "../services/api";

export function AuthProvider({ children }) {
  const [organization, setOrganization] = useState(null);

  const [loading, setLoading] = useState(
    () => Boolean(localStorage.getItem("token"))
  );

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setOrganization(null);
  }, []);

  const register = async (organizationData) => {
    const response = await api.post(
      "/organizations/register",
      organizationData
    );

    return response.data;
  };

  const login = async (credentials) => {
    const response = await api.post(
      "/organizations/login",
      credentials
    );

    const { token, organization } = response.data.data;

    localStorage.setItem("token", token);
    setOrganization(organization);

    return organization;
  };

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) return;

    let cancelled = false;

    const loadProfile = async () => {
      try {
        const response = await api.get("/organizations/me", {
          params: {
            _t: Date.now(),
          },
          headers: {
            "Cache-Control": "no-cache",
            Pragma: "no-cache",
          },
        });

        if (!cancelled) {
          setOrganization(response.data.data);
        }
      } catch (error) {
        if (cancelled) return;

        // Only remove the token when authentication is genuinely invalid.
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          setOrganization(null);
        } else {
          console.error(
            "Unable to load organization profile:",
            error.response?.data?.message || error.message
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        organization,
        loading,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
