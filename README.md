# CampusFix

CampusFix is a MERN-stack campus issue-management application designed to help students report campus problems and allow administrators to manage and track submitted complaints through a centralized workspace.

## Features

### Student
- Student registration and login.
- Submit campus complaints.
- View complaints associated with their account.
- Track complaint status and updates.

### Administrator
- Dedicated administrator login.
- View complaints submitted by students.
- Manage complaint details and status.
- Access a centralized complaint-management workspace.

### Security and Authorization
- Server-side role-based access control.
- Protected API endpoints using authentication middleware.
- Public registration creates student accounts only.
- Administrator accounts are provisioned through an explicit server-side operation.
- Students can access only complaints associated with their accounts.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT |
| Package Manager | npm |

## Project Structure

```text
CampusFix/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
├── .gitignore
├── package.json
└── README.md
```

## Requirements

- Node.js 18 or later
- npm
- MongoDB (local installation or hosted MongoDB instance)

## Installation and Setup

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd CampusFix
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the following variables with your own values:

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
npm run create-admin
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

The frontend uses `http://localhost:5000/api` by default. Configure `VITE_API_URL` if the backend is hosted at another address.

## Application Access

- Students can register through the public registration workflow.
- Administrators use the dedicated Administrator access workflow.
- Administrator accounts must be provisioned through the backend script.

## Data Handling

Complaints created before account ownership was introduced may not have a student reference. Such records remain accessible to administrators but are not exposed to student accounts.

## Testing and Validation

The main workflows to verify before submission include:

- Student registration and login.
- Complaint submission and retrieval.
- Student access restrictions.
- Administrator authentication.
- Administrator complaint management.
- Backend validation and error handling.
- MongoDB connectivity and persistence.

## Security Considerations

- Keep `.env` files and credentials private.
- Never commit real secrets to GitHub.
- Use a unique administrator password.
- Use HTTPS in production.
- The current client stores bearer tokens in local storage. An HTTP-only, secure, same-site cookie session may be considered for a stronger production security model.

## AI-Assisted Development — Code0

This project was developed with the support of the Code0 VS Code extension as part of the Frigga Cloud Labs practical assessment.

Document 3–5 genuine development activities here. For each activity, explain:

1. What task you used Code0 to assist with.
2. What you independently reviewed or tested.
3. What the final outcome was.

Do not claim activities that you did not actually perform.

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

## Demo

**Live Demo:** Pending deployment.

**GitHub Repository:** https://github.com/simran21122/CampusFix

## Known Limitations

Document any remaining bugs, incomplete functionality, or deployment limitations discovered during testing.

## Author

Developed as a practical MERN-stack application for the Frigga Cloud Labs Software Developer Intern assessment.