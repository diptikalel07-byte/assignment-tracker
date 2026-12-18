# CampusTrack – College Assignment & Lab Submission Tracker

CampusTrack is a simple full-stack web application designed to help students organise their academic work in one place. It allows students to manage assignments, projects, practicals, presentations and other academic activities without having to track everything manually.

I built this project using the MERN stack (MongoDB, Express.js, React.js and Node.js) as part of my practical development assignment.

## Features

- **User Registration & Login:** Students can create an account and securely log in.
- **Secure Authentication:** Passwords are hashed before being stored, and JWT is used for authentication.
- **Personal Task Management:** Add, edit and delete academic tasks.
- **Task Status:** Mark assignments as submitted and track pending or overdue work.
- **Priority Management:** Set High, Medium or Low priority for each task.
- **Search & Filters:** Find tasks using keywords, status, type and priority.
- **Calendar View:** View academic deadlines by date.
- **Progress Analytics:** Check overall completion and subject-wise progress.
- **Individual User Data:** Each account can access only its own assignments.

## Technology Stack

| Part | Technology |
|---|---|
| Frontend | React.js, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JSON Web Token (JWT) |
| Password Security | bcryptjs |
| API Testing | Browser / REST client |
| Development Tools | Visual Studio Code, npm |

## Project Structure

```text
assignment-tracker/
│
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── Dashboard.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

## Getting Started

Follow these steps to run CampusTrack on your local machine.

### Prerequisites

Make sure you have installed:

- Node.js and npm
- MongoDB Community Server
- Visual Studio Code

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd assignment-tracker
```

Replace the repository URL with your actual GitHub repository URL.

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/college_tracker
JWT_SECRET=your_private_random_secret
```

Use your own private JWT secret. Do not share or upload this file.

Start the backend:

```bash
npm start
```

The backend runs on:

`http://localhost:5000`

### 3. Set up the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## How to Use

1. Register a new account using your name, phone number, email and password.
2. Log in using your registered email and password.
3. Add assignments, projects or practical tasks.
4. Set their due dates and priority levels.
5. View, update or delete tasks whenever needed.
6. Mark completed work as submitted.
7. Use the calendar and analytics sections to monitor your academic progress.
8. Log out when finished.

## Security and Data Management

CampusTrack uses password hashing with bcryptjs and JWT-based authentication.

Each assignment is associated with its respective user account. This ensures that students can access their own tasks after logging in, without seeing assignments belonging to other users.

Environment variables are used to keep database connection details and authentication secrets outside the source code.

## Future Improvements

Some features that could be added in future versions include:

- Assignment reminder notifications.
- File attachments for submissions.
- Cloud database hosting.
- Email notifications for upcoming deadlines.
- Deployment for public access.

## Project Status

The core application has been developed and tested locally. Registration, login, task management, account-wise data separation, calendar and analytics features are working as expected in my tests.

## Author

Dipti Kalel

BCA Student

Developed as part of a Software Developer Internship practical assignment.

---

CampusTrack – Organise your academic work, stay on top of deadlines, and keep track of your progress.