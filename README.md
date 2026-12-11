### Login credentials
 - email : 	rahul.verma.demo@gmail.com
 - password : InnovateX@2027

# EventFlow – Event Management & Registration Platform

EventFlow is a web-based event management and registration platform that allows organizations to create and manage events, build customizable event landing pages, configure dynamic registration forms, manage ticket categories, and handle attendee registrations.

The platform provides an organizer dashboard for managing events and registrations, along with public-facing event pages where participants can view event information and register.

## Features

### 1. Organization Authentication
- Organization registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected organizer routes.
- Organization-specific data access.
- Organization profile access.

### 2. Organizer Dashboard
- Dashboard overview and statistics.
- Event management access.
- Registration and attendee management.
- Quick access to platform modules.

### 3. Event Management
- Create and manage events.
- Store event details such as name, description, category, date, and time.
- Update event information.
- Manage event publishing and registration status.

### 4. Landing Page Builder
- Create an event-specific landing page.
- Customize page content and theme settings.
- Add and manage dynamic content sections.
- Retrieve published landing pages through public routes.
- Update existing landing pages.

### 5. Dynamic Registration Form Builder
- Create event-specific registration forms.
- Add configurable registration fields.
- Configure required and optional fields.
- Support different field types, including:
  - Short text
  - Long text
  - Email
  - Phone
  - Number
  - Dropdown
  - Radio
  - Checkbox
  - Date
- Configure options for applicable field types.
- Publish registration forms.

### 6. Ticket Category Management
- Create ticket categories.
- Configure ticket price and capacity.
- Set ticket sales start and end dates.
- Manage ticket category status.
- Track sold ticket counts.

### 7. Event Publishing
- Publish events after validating the required setup.
- Provide public event page URLs.
- Keep event publishing and registration availability as separate controls.

### 8. Participant Registration
- Public event registration.
- Dynamic form-based attendee information collection.
- Registration validation.
- Ticket capacity and sales-period validation.
- Registration confirmation email.

### 9. Attendee Management
- View attendee registrations.
- Search and filter registrations.
- Manage attendee check-in.
- Handle registration cancellation.
- Export attendee data to CSV.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8 |
| Styling | Tailwind CSS v4 |
| Routing | React Router v7 |
| HTTP Client | Axios |
| Icons | Lucide React |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas |
| ODM | Mongoose 9 |
| Authentication | JWT |
| Password Security | bcryptjs |
| Validation | express-validator |
| Email Service | Nodemailer |
| Development | Git, GitHub, Thunder Client |

## Project Structure

The project separates the frontend and backend into independent directories.

```text
event-platform/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── .env.example
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── middlewares/
│   │   │   └── errorHandler.js
│   │   ├── routes/
│   │   │   ├── organization.routes.js
│   │   │   ├── event.routes.js
│   │   │   ├── dashboard.routes.js
│   │   │   ├── landingPage.routes.js
│   │   │   ├── registrationForm.routes.js
│   │   │   ├── ticketCategory.routes.js
│   │   │   └── attendeeRegistration.routes.js
│   │   └── ...
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── ...
│
└── README.md
```

The structure above highlights the main verified application areas. Additional files and modules are maintained within their respective directories.

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js
- npm
- MongoDB Atlas account or a MongoDB connection string
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd event-platform
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with the actual repository URL.

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory using `.env.example` as a reference.

Configure the required environment variables:

```dotenv
PORT=5000

MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/eventflow

JWT_SECRET=replace_with_a_long_secure_random_secret

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_google_app_password
EMAIL_FROM=your_email@gmail.com
```

Update the values with your own MongoDB, JWT, and SMTP configuration.

Start the backend in development mode:

```bash
npm run dev
```

Or start it normally:

```bash
npm start
```

The backend uses port `5000` by default.

Health check:

```text
GET http://localhost:5000/api/health
```

### 3. Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend development server URL will be displayed in the terminal by Vite.

### 4. Available Frontend Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build |

### 5. Available Backend Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the backend using Nodemon |
| `npm start` | Start the backend using Node.js |

## Environment Variables

### Backend

| Variable | Description | Required |
|---|---|---|
| `PORT` | Backend server port; defaults to 5000 | No |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret used to verify JWT tokens | Yes |
| `SMTP_HOST` | SMTP server hostname | For email |
| `SMTP_PORT` | SMTP server port | For email |
| `SMTP_USER` | SMTP account username | For email |
| `SMTP_PASS` | SMTP account password or app password | For email |
| `EMAIL_FROM` | Sender email address; falls back to `SMTP_USER` | No |

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend API base URL |

**Important:** Never commit real `.env` files, passwords, database credentials, SMTP credentials, or JWT secrets to GitHub. Commit only the `.env.example` files.

## API Overview

The backend exposes the following API route groups:

| Route Group | Base Endpoint | Purpose |
|---|---|---|
| Organization | `/api/organizations` | Organization registration, login, profile, and authentication |
| Events | `/api/events` | Event management |
| Dashboard | `/api/dashboard` | Dashboard statistics |
| Landing Pages | `/api/landing-pages` | Landing page creation and management |
| Registration Forms | `/api/registration-forms` | Dynamic registration form management |
| Ticket Categories | `/api/ticket-categories` | Ticket configuration and capacity |
| Attendee Registrations | `/api/attendee-registrations` | Participant registration and attendee management |

Health endpoint:

```text
GET /api/health
```

All API routes are prefixed with `/api`.

## Authentication and Security

The application implements the following security measures:

- Password hashing using bcryptjs.
- JWT-based organization authentication.
- Protected backend routes using authentication middleware.
- Bearer token verification.
- Organization identification from verified JWT claims.
- Request validation using express-validator.
- Centralized error-handling middleware.
- Environment-based configuration for sensitive credentials.

The backend connects to MongoDB before starting the HTTP server.

## Testing

Backend APIs were developed and tested using Thunder Client.

The tested application workflows include:

- Organization registration and login.
- Organization profile access and logout.
- Event creation and retrieval.
- Landing page creation, updating, and retrieval.
- Dashboard statistics.
- Registration form management.
- Ticket category management.
- Public event page access.
- Participant registration.
- Attendee management workflows.

The frontend and backend were also tested together through end-to-end application workflows, including public event viewing and attendee registration.

Frontend validation commands:

```bash
npm run lint
npm run build
```

Run these commands from the `frontend` directory before submission.

## Demo Information

**Demo Event:** Annual AI & Technology Summit 2027

| Detail | Value |
|---|---|
| Event Name | Annual AI & Technology Summit 2027 |
| Event Date | 15 April 2027 |
| Time | 9:00 AM – 5:00 PM |
| Venue | Lulu Mall, Lucknow |
| Organizer | Tech Events India |
| Ticket Category | General Admission |
| Ticket Price | ₹0 |
| Ticket Capacity | 100 |

These are sample demonstration details, not a confirmed real-world event.

**Demo Organizer Credentials**

```text
Email: ADD_DEMO_ORGANIZER_EMAIL
Password: ADD_DEMO_ORGANIZER_PASSWORD
```

Add dedicated demo credentials before sharing the repository. Do not include personal account credentials or production secrets.

**Public Event URL**

```text
ADD_DEPLOYED_PUBLIC_EVENT_URL
```

## Known Limitations

Add any remaining known issues or limitations discovered during final testing here.

No additional unresolved application limitations are documented in this README.

## Future Enhancements

Potential future improvements include:

- Advanced analytics and reporting.
- Additional landing page templates.
- More advanced attendee communication tools.
- Payment gateway integration, if required.
- An administrative management panel.

These are possible future improvements and are not claimed as completed features.

## Deployment

The application can be deployed using separate frontend and backend hosting services.

Before deployment:

1. Configure the production MongoDB connection string.
2. Set a secure production JWT secret.
3. Configure SMTP credentials if registration emails are required.
4. Set `VITE_API_BASE_URL` to the deployed backend API URL.
5. Configure the frontend and backend environment variables on their respective hosting platforms.
6. Run the frontend production build and verify the deployed application workflows.

**Deployment URL:** ADD_DEPLOYMENT_URL

## Repository

**GitHub Repository:** ADD_GITHUB_REPOSITORY_URL

## Assignment Context

This project was developed as part of the Event Management & Registration Platform hiring assignment for Addon Shareware Private Limited.

The implementation focuses on organization authentication, event management, a customizable landing page builder, dynamic registration forms, ticket categories, publishing, participant registration, and attendee management.

## Author

**Developer:** ADD_YOUR_NAME

**Project:** EventFlow – Event Management & Registration Platform

## 🌐 Access Public Event Landing Page

Visitors can access published event landing pages directly through their public URLs without creating an account or logging in.

### Digital Marketing Masterclass 2027

**Public Landing Page:**

https://event-plateform-nine.vercel.app/event/6b1bcd115a6c8b730f163748

### How to Access

1. Open the public landing page URL in any web browser.
2. No organization login is required to view the published event.
3. Browse the event description, agenda, speakers, and other event information.
4. Click the **Register Now** button to access the attendee registration form.
5. Complete and submit the registration form to register for the event.

### Public Event URL Structure

```text
https://event-plateform-nine.vercel.app/event/<EVENT_ID>
```

Replace `<EVENT_ID>` with the corresponding event ID to access another published event.

**Note:** The event must be published, with its landing page and registration form configured, and an active ticket category available for registration.
---

