# CampusFlow – Smart Campus Activity & Event Management System

## About the Project
CampusFlow is a web-based campus management platform designed to simplify student activities, event registrations, club management, announcements, and notifications.

## Features
- Student Registration and Login
- Admin Login and Dashboard
- Event Management
- Event Registration and Cancellation
- Club Management
- Announcements
- Notifications
- Calendar and Event Filtering
- Student Management

## Technologies Used

**Frontend**
- React.js
- Vite
- React Router
- CSS
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

## Project Structure
```text
CampusFlow/
├── frontend/
├── backend/
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository
```bash
git clone https://github.com/divyapotharaju2007-IT/CampusFlow.git
cd CampusFlow
```

### 2. Install backend dependencies
```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/campusflow
JWT_SECRET=your_random_secret
```

### 4. Start the backend
```bash
npm run dev
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 6. Start the frontend
```bash
npm run dev
```

Open the local URL displayed by Vite, usually:
http://localhost:5173

## Database
CampusFlow uses MongoDB to store student accounts, events, clubs, announcements, registrations, and notifications.

## Admin Account Setup

An admin account must be created in the local MongoDB database before accessing the Admin Portal.

Use the project's admin seeding script, if available, or configure an admin account through the authorized setup process.

## Application URLs

Service URL:

Frontend

http://localhost:5173

Backend

http://localhost:5000

MongoDB

mongodb://127.0.0.1:27017

## Screenshots

Login Page

![alt text](screenshots/login.png)

Student Dashboard

![alt text](screenshots/student-dashboard.png)

Events Page
![alt text](screenshots/events.png)


Admin Dashboard

![alt text](screenshots/admin-dashboard.png)

Manage Events

![alt text](screenshots/manage-events.png)

Manage Students

![alt text](screenshots/manage-students.png)

## Future Enhancements

Email and SMS notifications.

Online event ticket generation.

Advanced analytics and reporting.

Improved mobile responsiveness.

Real-time campus updates.

## Team Details

**Team Name:** [Your Team Name]

**Team Members:**

- **Divya Potharaju** – Frontend Development & Project Integration
- **Hasini Kola** – Backend Development & API Integration
- **Durganti Kirthana** – UI/UX Design & Frontend Support
- **K.Hasini** – Testing, Documentation & Database Support

**Institution:** Institute of Aeronautical Engineering (IARE)  
**Department:** Information Technology  
**Competition:** Dev Duel


## Project Purpose
To provide a centralized platform for managing campus activities and improving communication between students and administrators.

## Developed For
Dev Duel – Project Submission