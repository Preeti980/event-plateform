

# Event Management Platform — Backend

## Project Overview

Backend API for an Event Management Platform. Organizations can create and manage events, configure event landing pages and registration forms, define ticket categories, receive attendee registrations, and manage attendee check-in and cancellation.

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT authentication
- `express-validator` for request validation

> Confirm the exact package versions in `package.json`.

## Setup

1. Open the `backend` directory.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure the environment variables in `.env`:

   ```env
   PORT=5000
   MONGODB_URI=<your-mongodb-connection-string>
   JWT_SECRET=<your-jwt-secret>
   ```

   Use the actual variable names from the project’s configuration files. Do not commit `.env` or share real secrets.

4. Start the development server:

   ```bash
   npm run dev
   ```

The API runs locally at `http://localhost:5000`. Routes are mounted under `/api`.

## Current Backend Structure

The following files and folders have been confirmed during development:

```text
backend/
└── src/
    ├── controllers/
    │   └── attendeeRegistration.controller.js
    ├── middlewares/
    │   └── auth.middleware.js
    ├── models/
    │   ├── event.model.js
    │   ├── registrationForm.model.js
    │   ├── ticketCategory.model.js
    │   └── attendeeRegistration.model.js
    ├── routes/
    │   ├── registrationForm.routes.js
    │   └── attendeeRegistration.routes.js
    ├── services/
    │   └── attendeeRegistration.service.js
    └── validators/
        └── attendeeRegistration.validator.js
```

This is a **partial structure** based on files reviewed so far; other files and modules may exist.

## Implemented Features

### 1. Organization Authentication

- Organization registration and login have been implemented.
- Protected routes use JWT authentication.
- The authentication middleware reads the bearer token and sets `req.organizationId`.
- Protected routes should verify that the requested resource belongs to the authenticated organization.

### 2. Events

- Event creation has been tested.
- Events are associated with an organization.
- The event model is located at `src/models/event.model.js`.

### 3. Event Landing Pages

- Landing page creation, retrieval, updating, and publishing have been tested.
- A landing page is associated with an event.
- Creating a second landing page for the same event returns `409 Conflict` with a message indicating that one already exists.
- A landing page document was observed in MongoDB with status `published`.

**Note:** Confirm the landing-page route and model filenames before documenting them here.

### 4. Registration Forms

Registration form routes are mounted at `/api` and include:

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/public/:eventId` | Retrieve a public registration form |
| `POST` | `/` | Create a form for an authenticated organization |
| `GET` | `/:eventId` | Retrieve an event’s form |
| `PATCH` | `/:eventId` | Update a form |
| `PATCH` | `/:eventId/publish` | Publish a form |

Form fields support text, email, number, textarea, select, checkbox, and date types. Forms have `draft` or `published` status.

### 5. Ticket Categories

- Ticket categories can be created, retrieved for an event, and updated.
- Categories include name, description, price, capacity, sold count, sales start/end dates, and active/inactive status.
- Ticket category names are unique per event.
- The model is located at `src/models/ticketCategory.model.js`.

### 6. Attendee Registration

- Public attendee registration is available through `POST /api/attendee-registrations`.
- Registration requires an event, ticket category, and answers to the published form.
- The service validates required fields, email format, number values, checkbox values, select options, and unknown form fields.
- Ticket status, sales dates, and capacity are checked.
- Ticket capacity is incremented atomically to avoid overselling.
- If saving the registration fails, the ticket count is rolled back.

### 7. Organizer Registration Management

- Authenticated organizations can retrieve registrations for an event through:

  ```http
  GET /api/attendee-registrations/event/:eventId
  ```

- The service checks that the event belongs to the authenticated organization.
- Results include the ticket category’s name and price and are sorted newest first.

### 8. Attendee Check-In and Cancellation

- Check-in and cancellation endpoints have been implemented and tested.
- Check-in prevents an attendee from being checked in more than once.
- Cancellation is allowed only for confirmed registrations.
- A cancellation attempt on an already-cancelled registration returns `400`.
- The exact route definitions and service behavior should be checked against the current code before making changes.

## Authentication for Protected Requests

For protected endpoints, use the organization’s JWT:

```http
Authorization: Bearer <token>
```

In Thunder Client, select **Auth → Bearer Token** and paste the token. Do not include the word `Bearer` in the token field if Thunder Client adds the prefix automatically.

## Development and Testing Notes

- Test one feature at a time.
- Complete the feature’s implementation and Thunder Client tests before moving to the next feature.
- Keep routes, controllers, services, models, and validators separated.
- Preserve existing API contracts unless a change is explicitly planned.
- Use valid MongoDB ObjectIds in URL parameters.
- A `404` may indicate that the ID is invalid or the resource does not exist.
- A `409` may indicate a duplicate action, such as creating a duplicate landing page or checking in an attendee twice.

## Next Planned Work

Build out the organizer-facing event management dashboard APIs. Potential tasks include:

- Event registration statistics
- Ticket-category registration counts and remaining capacity
- Attendee search and filtering
- CSV export

Confirm the assignment requirements and existing code before implementing these.

## Working Agreement for Future Development

When continuing this project with an assistant:

1. Read this README first.
2. Ask for the current relevant files if their contents are not available.
3. Work on one feature at a time.
4. Provide the complete code for that feature together, rather than splitting it across many small replies.
5. Explain where each file belongs.
6. Provide detailed Thunder Client test steps and sample data.
7. Debug the feature until its tests pass before moving on.
8. Do not modify unrelated features or invent existing file contents.

