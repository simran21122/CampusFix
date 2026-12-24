# CampusFix

CampusFix is a MERN-stack campus issue-management application designed to help students report campus problems and allow administrators to manage, track, and resolve submitted complaints through a centralized workspace.

## Features

### Student
- Student registration and login.
- Submit campus complaints.
- View complaints associated with their account.
- Track complaint status and updates.
- View complaint details.

### Administrator
- Dedicated administrator login.
- View complaints submitted by students.
- Manage complaint details and status.
- Assign maintenance staff.
- Add administrative remarks and resolution notes.
- Access a centralized complaint-management workspace.

### Security and Authorization
- Server-side role-based access control.
- Protected API endpoints using authentication middleware.
- Public registration creates student accounts only.
- Administrator accounts are provisioned through a server-side script.
- Students can access only complaints associated with their accounts.
- Password hashing using bcrypt.
- JWT-based authentication.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| Styling | Tailwind CSS |
| API Communication | Axios |
| Build Tool | Vite |
| Package Manager | npm |

## Project Structure

```text
CampusFix/
│
├── backend/
│   ├── config/
│   │   └── db.js                       # MongoDB connection setup
│   │
│   ├── controllers/
│   │   ├── authController.js           # Authentication and account operations
│   │   └── complaintController.js      # Complaint business logic
│   │
│   ├── middleware/
│   │   └── auth.js                     # Authentication and authorization
│   │
│   ├── models/
│   │   ├── Complaint.js                # Complaint data model
│   │   └── User.js                     # User data model
│   │
│   ├── routes/
│   │   ├── authRoutes.js               # Authentication API routes
│   │   └── complaintRoutes.js          # Complaint API routes
│   │
│   ├── scripts/
│   │   └── createAdmin.js              # Administrator account provisioning
│   │
│   ├── .env.example                    # Environment variable template
│   ├── package.json                    # Backend dependencies and scripts
│   └── server.js                       # Express server entry point
│
├── frontend/
│   ├── public/
│   │   └── campusfix-logo.png          # Application logo
│   │
│   ├── src/
│   │   ├── assets/                     # Frontend assets
│   │   │
│   │   ├── components/
│   │   │   └── CampusLogo.jsx          # Reusable logo component
│   │   │
│   │   ├── context/
│   │   │   ├── AuthContext.jsx         # Authentication state management
│   │   │   └── NotificationContext.jsx # Notification state management
│   │   │
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx            # Student and admin authentication
│   │   │   ├── ComplaintDetails.jsx    # Complaint details view
│   │   │   ├── ComplaintList.jsx       # Complaint listing and management
│   │   │   ├── CreateComplaint.jsx     # Complaint submission
│   │   │   └── Home.jsx                # Dashboard and home page
│   │   │
│   │   ├── services/
│   │   │   └── api.js                  # API client configuration
│   │   │
│   │   ├── App.css                     # Application styles
│   │   ├── App.jsx                     # Main application layout and routes
│   │   ├── index.css                   # Global styles
│   │   └── main.jsx                    # React entry point
│   │
│   ├── eslint.config.js                # ESLint configuration
│   ├── index.html                      # HTML entry point
│   ├── package.json                    # Frontend dependencies and scripts
│   ├── postcss.config.js               # PostCSS configuration
│   ├── README.md                       # Frontend documentation
│   ├── tailwind.config.js              # Tailwind CSS configuration
│   ├── vercel.json                     # Vercel deployment configuration
│   └── vite.config.js                  # Vite configuration
│
├── screenshots/                        # Application screenshots
│   ├── admin-complaints.png
│   ├── admin-dashboard.png
│   ├── admin-management-update.png
│   ├── admin-sign-in.png
│   ├── complaint-category.png
│   ├── complaint-details.png
│   ├── complaint-form.png
│   ├── student-complaints.png
│   ├── student-dashboard.png
│   ├── student-registration.png
│   ├── student-sign-in.png
│
├── .gitignore                          # Git ignore rules
├── package.json                        # Root package configuration
└── README.md                           # Main project documentation
```

## Requirements

- Node.js 18 or later (use a version compatible with project dependencies).
- npm.
- MongoDB local installation or a MongoDB Atlas connection.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/simran21122/CampusFix.git
cd CampusFix
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory using `.env.example` as a reference.

Configure the following environment variables with your own values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
ADMIN_NAME=Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_admin_password
```

Provision the administrator account:

```bash
node scripts/createAdmin.js
```

Start the backend development server:

```bash
npm run dev
```

The backend runs on port 5000 by default.

### 3. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

The frontend uses `http://localhost:5000/api` by default. Configure `VITE_API_URL` if the backend is hosted at another address.

Open the local URL provided by Vite in your browser.

## Application Workflows

### Student Workflow

1. Register using the student registration page.
2. Sign in using student credentials.
3. Access the student dashboard.
4. Submit a complaint with the required information.
5. View submitted complaints and track their status.

### Administrator Workflow

1. Provision an administrator account through the backend script.
2. Sign in through the administrator login page.
3. Access the administrator dashboard.
4. View complaints submitted by students.
5. Review complaint details and manage complaint status.
6. Assign maintenance staff and add administrative remarks where applicable.

## Data Handling

Complaints created before account ownership was introduced may not have a student reference. Such records remain accessible to administrators but are not exposed to student accounts.

## Testing and Validation

The following application workflows were manually tested:

- Student registration and login.
- Complaint submission.
- Student complaint listing.
- Administrator authentication.
- Administrator complaint viewing.
- Complaint details and management.
- Complaint status updates.
- MongoDB connectivity and persistence.

Additional validation performed:

- Frontend production build completed successfully.
- Frontend lint command completed successfully.


## AI-Assisted Development — Code0

Code0, the VS Code extension, was used during the development and review of CampusFix as part of the Frigga Cloud Labs Software Developer Intern practical assessment.

### Activity 1: MERN Architecture Review

**Task:** Used Code0 to review the existing CampusFix application architecture without modifying source files.

**What Code0 Assisted With:**
- Reviewed the React frontend structure, Express routes, controllers, MongoDB models, and authentication middleware.
- Traced student registration and login workflows.
- Examined administrator authentication and role-based access control.
- Analyzed complaint creation, retrieval, updating, and deletion workflows.
- Identified potential security, maintainability, and testing improvements.

**Independent Verification:**
- Reviewed the reported implementation details and file paths against the existing project.
- Examined authentication and authorization workflows.
- Manually tested the main student and administrator workflows.

**Outcome:** Gained a clearer understanding of the application's architecture, request flow, access-control mechanisms, and potential areas for improvement. No source files were modified during this review.

### Activity 2: Backend API and Security Review

**Task:** Used Code0 to conduct a backend API and security review of CampusFix without modifying existing source files.

**What Code0 Assisted With:**
- Reviewed Express server configuration and REST API route organization.
- Examined request validation and error-handling mechanisms.
- Analyzed JWT authentication and bcrypt password hashing.
- Reviewed student and administrator authorization controls.
- Inspected MongoDB queries, schema validation, and data relationships.
- Identified potential security and maintainability improvements.

**Independent Verification:**
- Reviewed the reported backend file paths and implementation details.
- Compared findings with the existing authentication middleware, controllers, routes, and database models.
- Preserved the existing working backend without applying unverified changes.

**Key Findings:**
- Authentication endpoints could benefit from rate limiting and protection against repeated failed login attempts.
- CORS configuration should be restricted to trusted frontend origins before production deployment.
- Startup validation for environment variables such as `JWT_SECRET` and `MONGO_URI` could improve reliability.
- Additional security headers and audit logging could strengthen production security.
- Database indexing and centralized request validation could improve maintainability as the application grows.

**Outcome:** Obtained a structured assessment of backend security, API design, authorization, and database operations, along with practical recommendations for future improvements. No source files were modified during this review.

### Activity 3: React Frontend Code Quality Review

**Task:** Used Code0 to review the CampusFix React frontend for code quality, maintainability, accessibility, and performance without modifying source files.

**What Code0 Assisted With:**
- Reviewed React component organization and reusability.
- Examined Context API usage and authentication state management.
- Analyzed Axios integration, API error handling, and protected routes.
- Evaluated form validation and user experience.
- Reviewed responsive design, semantic HTML, and accessibility.
- Identified duplicated utilities, modal markup, and potential performance improvements.

**Key Findings:**
- Several pages contain duplicated UI patterns and utility functions that could become reusable components.
- Client-side validation and field-level error messages could improve form feedback.
- Modals could benefit from focus trapping for keyboard accessibility.
- Complaint filtering and pagination could be optimized as the dataset grows.
- API navigation, request timeouts, and error handling could be improved incrementally.

**Independent Verification:**
- Manually tested the student and administrator workflows.
- Confirmed that the existing frontend production build and lint checks complete successfully.
- Preserved the existing working application without applying unverified changes.

**Outcome:** Received a structured frontend improvement roadmap covering component reuse, state management, accessibility, API integration, and performance. No source files were modified during this review.

### Activity 4: Testing Coverage and End-to-End Workflow Review

**Task:** Used Code0 to review the application's testing coverage and critical user workflows.

**Areas Reviewed:**
- Student registration and login.
- Admin authentication and role-based access.
- Complaint creation, validation, and ownership restrictions.
- Admin complaint management and status updates.
- API error handling and invalid input scenarios.
- MongoDB data consistency and edge cases.
- Existing automated tests and missing test coverage.

**How Code0 Helped:** Identified potential failure scenarios and suggested test cases for important application workflows.

**Independent Verification:** Reviewed the relevant frontend and backend implementation and confirmed that automated backend and end-to-end tests are not currently configured.

**Outcome:** Received a testing report identifying existing safeguards, potential edge cases, and recommended improvements without modifying application files.

## Screenshots

### Student Authentication

![Student Sign In](screenshots/student-sign-in.png)

![Student Registration](screenshots/student-registration.png)

### Student Workspace

![Student Dashboard](screenshots/student-dashboard.png)

![Student Complaints](screenshots/student-complaints.png)

![Complaint Form](screenshots/complaint-form.png)

![Complaint Category](screenshots/complaint-category.png)

### Administrator Workspace

![Admin Sign In](screenshots/admin-sign-in.png)

![Admin Dashboard](screenshots/admin-dashboard.png)

![Admin Complaints](screenshots/admin-complaints.png)

![Complaint Details](screenshots/complaint-details.png)

![Admin Management Update](screenshots/admin-management-update.png)

## Demo and Repository

**GitHub Repository:**  
https://github.com/simran21122/CampusFix

**Live Demo:**  
https://campusfix-seven-xi.vercel.app/

## Demo Credentials

**Admin Login**
- Email: `admin@campusfix.com`
- Password: `CampusFixAdmin@2026`

**Student Login**
- Register a new account using the Student Registration page.

## Known Limitations

- Automated backend and end-to-end tests are not currently configured.
- JWT tokens are stored in browser local storage.
- Additional security improvements and automated testing can be considered in future iterations.

## Author

Developed as a practical MERN-stack application for the Frigga Cloud Labs Software Developer Intern assessment.