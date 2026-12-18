# CampusTrack – College Assignment & Lab Submission Tracker

CampusTrack is a full-stack web application designed to help college students manage their assignments and lab submissions in one place. Students can create an account, log in, organise their tasks, track deadlines, and update their submission status.

The project was developed as part of the Software Developer Intern practical development challenge at Frigga Cloud Labs.

## Features

- **User Authentication:** Register and log in using a secure authentication system.
- **Personal Task Management:** Add, edit, and delete assignments.
- **Submission Tracking:** Mark assignments as submitted.
- **Account Separation:** Each user can access only their own assignments.
- **Dashboard:** View assignment information in an organised dashboard.
- **Search and Filters:** Find assignments using available search and filtering options.
- **Calendar:** View assignment deadlines.
- **Analytics:** Get an overview of assignment progress.
- **Input Validation:** Validate registration details and assignment information.

## Technologies Used

**Frontend**
- React.js
- Vite
- CSS

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Authentication**
- JSON Web Token (JWT)
- bcryptjs

**Development Tools**
- Visual Studio Code
- Git and GitHub
- Code0 VS Code Extension

## Project Structure

```text
assignment-tracker/
│
├── backend/
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Assignment.js
│   │   └── user.js
│   ├── routes/
│   │   ├── assignmentRoutes.js
│   │   └── authRoutes.js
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
├── .gitignore
└── README.md
```

*The filenames shown above should match the actual filenames in the repository.*

## Getting Started

Follow these steps to run CampusTrack locally.

### 1. Clone the repository

```bash
git clone https://github.com/diptikalel07-byte/assignment-tracker.git
cd assignment-tracker
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/college_tracker
JWT_SECRET=your_long_random_secret
```

Use your own private JWT secret. Do not upload your `.env` file to GitHub.

Make sure MongoDB is installed and running before starting the backend.

### 4. Start the backend

From the `backend` folder, run:

```bash
npm start
```

The backend runs on:

```text
http://localhost:5000
```

### 5. Install frontend dependencies

Open another terminal and run:

```bash
cd frontend
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## How to Use

1. Register a new account.
2. Log in using your registered credentials.
3. Add assignments with their relevant details and due dates.
4. Edit or delete assignments when required.
5. Mark assignments as submitted once completed.
6. Use the dashboard, calendar, search, filters, and analytics to track your work.
7. Log out and log back into the same account to access its saved assignments.

Each account has its own assignment records.

## Authentication and Data Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Protected routes require a valid authentication token.
- Assignment records are associated with their respective user accounts.
- Backend routes check ownership when accessing or modifying assignments.
- Environment variables are used for database configuration and the JWT secret.

## Testing

The following application workflows were manually checked during development:

- User registration and login.
- Assignment creation, editing, and deletion.
- Assignment submission status updates.
- Account-specific assignment storage.
- Logging out and logging back into an existing account.
- Browser console and backend error checks.

## Code0 AI Development Experience

Code0, the VS Code extension provided for the challenge, was used as a development assistant to review the project and prepare testing guidance.

### 1. Project Architecture Analysis

Used Code0 to review the frontend and backend structure, understand the API routes, database models, authentication flow, and how assignments are linked to individual users.

**Outcome:** Helped me understand the overall application structure and how its different parts communicate.

### 2. Backend Security Review

Used Code0 to review registration, login, JWT authentication, assignment routes, and user-specific data access.

**Outcome:** Identified areas to consider improving, including request validation, rate limiting, and safer error handling. I reviewed its findings against the existing backend code.

### 3. Testing Plan Preparation

Used Code0 to prepare a manual testing plan covering registration, login, invalid credentials, assignment operations, authentication checks, and account separation.

**Outcome:** Provided a structured checklist of expected behaviour and possible error scenarios for testing.

### 4. Frontend Code Review

Used Code0 to review the React components, authentication flow, API calls, form validation, and dashboard structure.

**Outcome:** Identified potential improvements related to session expiry, loading states, API configuration, and code organisation.

### My Experience with Code0

I used Code0 to understand and review my application rather than relying on it to make changes automatically. I checked its suggestions against the existing code and tested the main application workflows independently. These activities helped me better understand the project and identify areas for future improvement.

## Future Improvements

- Add assignment reminders and notifications.
- Improve mobile responsiveness.
- Add automated testing.
- Improve session management and API security.
- Support deployment with environment-specific configuration.

## Project Status

The main application features have been implemented and the core workflows have been manually tested.


## Screenshots

The following screenshots demonstrate the main features and user interface of CampusTrack.

### 1. Login Page
![CampusTrack Login](screenshots/login.png)

### 2. Dashboard
![CampusTrack Dashboard](screenshots/dashboard.png)

### 3. My Tasks
![CampusTrack My Tasks](screenshots/mytasks.png)

### 4. Add Assignment
![Add Assignment](screenshots/add-task.png)

### 5. Calendar
![CampusTrack Calendar](screenshots/mycalendar.png)

## Author

**Dipti Kalel**

Software Developer Intern Practical Challenge  
Frigga Cloud Labs