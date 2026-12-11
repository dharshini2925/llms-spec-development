# Registration Form

## Form Navigation

- When the user clicks **Registration**, display the registration form.
- Keep navigation within the single-page application.

## Form Fields

- Name
- Email
- Course dropdown:
  - MEAN Stack
  - MERN Stack
  - Full Stack
- Location

## Form Submission

- Validate that all fields are completed and the email address is valid.
- On submission, send the form data to a Java Spring Boot backend API.
- Create a registrations table in PostgreSQL if it does not already exist.
- Save the submitted name, email, and course in the table.
- Show a success message or an appropriate error message.

## Backend API

- Build the backend API using Java and Spring Boot.
- Create an endpoint to receive and validate registration details.
- Save valid registrations to PostgreSQL and return a success or error response.
- Configure CORS to allow requests from the React application.

## Database Configuration

- Connect to a PostgreSQL database hosted on `localhost` and password 'Arun2926#' and the database 'postgres'
- Keep database credentials on the backend; do not expose them in the React application.