# Sign-In and User Dashboards

## Sign-In Button

- Add a **Sign In** button to the top-right corner of the home page.
- When clicked, open a sign-in form within the single-page application.

## Sign-In Form

- Include the following fields:
  - Email
  - Password
  - User type: Student, Faculty, or Admin
- Add a **New User? Sign Up** link that opens the sign-up form.
- Validate the form and authenticate the user through the Java Spring Boot API.
- After successful sign-in, redirect the user to the dashboard for their user type.
- Show an appropriate message if sign-in fails.

## Sign-Up Form

- Include the following fields:
  - Name
  - Email
  - Password
  - User type: Student, Faculty, or Admin
  - Course
  - Remarks
- Allow users to sign up as a Student, Faculty, or Admin.
- Validate the required fields and email address.
- On submission, save the user details and selected user type in PostgreSQL through the Spring Boot API.
- After successful registration, redirect the user to the sign-in form.
- Show an appropriate message if registration fails.

## Student Dashboard

- Display the signed-in student's details.
- Display the student's courses and assignments.
- Allow the student to add courses.
- Allow the student to view assignments only; students cannot create or edit them.

## Faculty Dashboard

- Allow faculty to add students and assign courses to them.
- Allow faculty to add assignments.
- List the courses for which the faculty member gives lectures.

## Admin Dashboard

- Allow admins to add students.
- Allow admins to add faculty.
- Allow admins to add courses.

## Security and Access

- Store passwords as secure hashes; do not store plain-text passwords.
- Protect dashboard routes and backend endpoints based on the authenticated user's role.
- Verify permissions on the backend for every protected action.
- Ensure users can access only the information and actions permitted for their role.
- Restrict creation of faculty and admin accounts to authorized admins.
- Keep database credentials on the backend and load them from environment variables.
- Make the forms and dashboards responsive across devices.