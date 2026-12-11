# Level Up LMS homepage

A responsive React single-page homepage based on `specs/homepage.md` and the draft LMS scope. Course names and prices are illustrative; paid enrollment and contact services are not yet connected.

## Run locally

Requires Node.js and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Use `npm run build` to create a production build in `dist/`, and `npm run preview` to preview that build.

The application entry point is `src/main.jsx`; styles are in `src/styles.css`.

## Registration API

The form uses the Spring Boot service in `backend/`. Start PostgreSQL on localhost. The default database and username are both `postgres`. The backend user needs permission to create or update the registration table and insert rows.

From the project root, run these PowerShell commands:

```powershell
cd backend
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `backend/.env` with your local PostgreSQL username and password. The backend reads this file from its working directory. Environment variables can also supply the values. With Java 17 and Maven installed, run `mvn spring-boot:run` from `backend/`. The service creates the `registrations` table on startup if needed.

Open the React site on the local URL printed by Vite and choose **Registration**. The frontend defaults to `http://127.0.0.1:8080/api/registrations`. If the API address changes, set `VITE_REGISTRATION_API_URL` to the new URL before starting Vite. The API allows local development origins on ports 5173, 5174 and 4173.

Run `mvn test` in `backend/` to exercise the registration API against an in-memory test database.

## Accounts and role dashboards

Choose **Sign In** in the header. All three user types are available on Sign Up. Student accounts activate immediately. Faculty and Admin sign-ups appear under **Pending account requests** in the Admin dashboard. An administrator verifies each requester's identity and role before approving the account. Faculty can add students, assign courses to the students they added, and publish assignments for their lecture courses. Admins can add user accounts and courses. The course lists here track academic assignments and do not grant paid lesson access.

To create the first administrator, set `LMS_ADMIN_EMAIL` and `LMS_ADMIN_PASSWORD` in the ignored `backend/.env` before starting Spring Boot. Use a unique email and a password of 12 to 128 characters. Startup creates the account if the email is unused. Later restarts do not change the stored password. Remove the bootstrap settings after signing in successfully.

The Vite dev and preview servers proxy `/api/accounts` to Spring Boot on port 8080. For an HTTPS deployment, route `/api/accounts` through the same site as the frontend and set `LMS_SECURE_COOKIES=true`. Restarting the backend clears its in-memory sessions.

## PDF chatbot

Use Node.js 22.13 or later. After `npm install`, run `npm run chat:mcp` from the project root in its own terminal. The MCP server indexes `LMSPrd.pdf` at startup and listens on `127.0.0.1:3001`. Restart it after changing the PDF. Set `LMS_PDF_MCP_PORT` for a different port and update `LMS_CHAT_MCP_URL` in `backend/.env` to match.

Start Spring Boot and Vite, then choose **Ask the LMS PDF**. The site posts to `/api/chat`, which Vite proxies to Spring Boot. Spring Boot searches the PDF through MCP and returns an excerpt with its page number. Keep the MCP server private. When deploying the frontend separately, proxy `/api/chat` to Spring Boot on the same site. Keep the draft PDF private to the MCP host and publish the chat only if the document is approved for the intended audience.

The local search can combine excerpts for multi-part questions, compare prices for named courses, and use the last answered question to resolve some short follow-ups. It returns the document fallback when it cannot support all parts. The browser sends only the current question and the last answered question as context.

Optional model-assisted passage selection uses the OpenAI Responses API. Set `LMS_CHAT_MODEL` to a model that supports structured outputs and `OPENAI_API_KEY` in the ignored `backend/.env`. When enabled, the backend sends the questions and candidate PDF excerpts to the provider. Displayed answers use only the selected excerpts. Configure request limits for the public endpoint before enabling the hosted model. Without a model configured, the backend returns the relevant excerpts directly and makes no model API calls.
