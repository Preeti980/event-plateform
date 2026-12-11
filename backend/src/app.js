
const express = require("express");
const cors = require("cors");

const errorHandler = require("./middlewares/errorHandler");
const organizationRoutes = require("./routes/organization.routes");
const eventRoutes = require("./routes/event.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const landingPageRoutes = require("./routes/landingPage.routes");
const registrationFormRoutes = require("./routes/registrationForm.routes");
const ticketCategoryRoutes = require("./routes/ticketCategory.routes");
const attendeeRegistrationRoutes = require("./routes/attendeeRegistration.routes");

const app = express();

// CORS configuration
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header, such as health checks.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Event Platform API is running",
  });
});

// API routes
app.use("/api/organizations", organizationRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/landing-pages", landingPageRoutes);
app.use("/api/registration-forms", registrationFormRoutes);
app.use("/api/ticket-categories", ticketCategoryRoutes);
app.use("/api/attendee-registrations", attendeeRegistrationRoutes);

// Global error handler — must be last
app.use(errorHandler);

module.exports = app;
