import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import Dashboard from "./pages/dashboard/Dashboard";
import Events from "./pages/events/Events";
import EventDetails from "./pages/events/EventDetails";

import LandingPages from "./pages/landing-pages/LandingPages";
import LandingPageEditor from "./pages/landing-pages/LandingPageEditor";

import Tickets from "./pages/tickets/Tickets";
import Registrations from "./pages/registrations/Registrations";

import RegistrationFormBuilder from "./pages/registration-forms/RegistrationFormBuilder";

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";
import PublicEventPage from "./pages/public-events/PublicEventPage";
import PublicLandingPage from "./pages/public-events/PublicLandingPage";
import { AuthProvider } from "./context/AuthProvider";

function AppRoutes() {
  return (
    <Routes>
      {/* Default route */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Public routes */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Public Event Landing Page */}
      <Route path="/event/:eventId" element={<PublicLandingPage />} />

      {/* Public Event Registration */}
      <Route path="/events/:eventId/register" element={<PublicEventPage />} />
      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Events */}
        <Route path="/events" element={<Events />} />
        <Route path="/events/:eventId" element={<EventDetails />} />

        {/* Landing Pages */}
        <Route path="/landing-pages" element={<LandingPages />} />
        <Route path="/landing-pages/:eventId" element={<LandingPageEditor />} />

        {/* Tickets */}
        <Route path="/tickets" element={<Tickets />} />

        {/* Registrations */}
        <Route path="/registrations" element={<Registrations />} />

        {/* Registration Form Builder */}
        <Route
          path="/registration-forms"
          element={<RegistrationFormBuilder />}
        />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
