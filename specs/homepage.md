# React Home Page Requirements

## LLMS PORTAL

Create a responsive single-page application (SPA) using React.


### 1. Project Setup

- Create the React project using an `npx` command.

### 2. Home Page

- Build the home page using React.
- Make the page responsive across desktop, tablet, and mobile devices.

### 3. Navigation

Add the following navigation options:

- Home
- Courses
- Registration
- Contact Us

### 4. Single-Page Application

- Implement the application as a single-page application.
- Ensure users can navigate between the sections without a full page reload.

### 5. External Data Using Axios

- Add an **External Data** option to the navigation menu after **Registration**.
- Use Axios to fetch user data from:
  `https://jsonplaceholder.typicode.com/users`
- Display the fetched data in a styled table.
- Make the table responsive across desktop, tablet, and mobile devices.

### 6. Courses Navigation

- When the user clicks **Courses**, display a dropdown with:
  - MEAN Stack
  - MERN Stack
  - Full Stack
- When the user hovers over a stack, display a submenu containing its courses.
- When the user selects a course, display its name and description on the page.
- Allow users to select another course and view its description.
- On touch devices, allow users to tap a stack to open its course list.
- Make the menus and course descriptions responsive.


### 7. Header Slider

- Add a slider with four slides to the header of the home page.
- Display course details on each slide, such as the course name, a short description, and an image.
- Include navigation controls so users can move between slides.
- Make the slider responsive across desktop, tablet, and mobile devices.