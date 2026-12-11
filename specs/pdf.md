# PDF-Based Chatbot

## Chatbot Interface

- Add a chatbot to the website with a button to open and close it.
- Allow users to type questions and submit them.
- Display the conversation with separate styles for user questions and chatbot answers.
- Make the chatbot responsive across desktop, tablet, and mobile devices.
- Show a loading indicator while an answer is being prepared.
- Display a helpful error message if the chatbot service is unavailable.

## Knowledge Source

- Use `prd.pdf` as the source for chatbot answers.
- Extract and index the PDF content so it can be searched for relevant information.
- Answer questions using only information found in `LMSprd.pdf`.
- If the PDF does not contain enough information to answer, respond:
  **“Answer not found in the provided document.”**
- Where possible, include the relevant page number with the answer.

## MCP Integration

- Use a Model Context Protocol (MCP) server to provide the chatbot backend with access to the PDF content.
- Provide an MCP tool that searches the indexed PDF and returns relevant passages and page numbers.
- Connect the Java Spring Boot backend to the MCP server.
- Send user questions from the React frontend to the Spring Boot backend.
- Use the retrieved PDF passages to generate an answer; do not treat the MCP server itself as the language model.
- Keep model API credentials and other secrets on the backend.

## Accessibility

- Make the chatbot usable with a keyboard.
- Add accessible labels to the chatbot button, input field, and controls.
- Maintain readable text and sufficient color contrast.