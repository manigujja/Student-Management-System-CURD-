# Student Management System - CRUD Application

## Project Description

This is a beginner-friendly web development minor project that manages student records. It uses a simple HTML, CSS, and JavaScript frontend with a Node.js and Express.js backend. Student data is stored permanently in an SQLite database.

## CRUD Explanation

CRUD means the four basic operations used in most database applications:

- **Create:** Add a new student record.
- **Read:** Display all saved student records.
- **Update:** Edit existing student details.
- **Delete:** Remove a student record permanently.

## Technologies Used

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- SQLite

## Installation Steps

1. Open the project folder:

   ```bash
   cd CRUD-Application
   ```

2. Install the required packages:

   ```bash
   npm install
   ```

## How to Run the Project

Start the server:

```bash
npm start
```

If PowerShell blocks `npm start` on your system, use this command instead:

```bash
node server.js
```

Open this URL in your browser:

```text
http://localhost:3000
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/students` | Create a new student |
| GET | `/api/students` | Read all students |
| PUT | `/api/students/:id` | Update a student by ID |
| DELETE | `/api/students/:id` | Delete a student by ID |

## Project Features

- Add new students using a form.
- Display all students in a responsive table.
- Edit existing student details.
- Delete students after confirmation.
- Store records permanently in SQLite.
- Validate all required fields.
- Validate email format.
- Validate phone number format.
- Keep registration numbers unique.
- Show success and error messages.
- Responsive design for desktop and mobile.

## Folder Structure

```text
CRUD-Application/
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── database/
│   └── students.db
├── server.js
├── package.json
└── README.md
```
