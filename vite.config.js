import { defineConfig } from 'vite';

const proxy = {
  '/api/accounts': 'http://127.0.0.1:8080',
  '/api/chat': 'http://127.0.0.1:8080',
};

export default defineConfig({
  server: { proxy, cors: false },
  preview: { proxy, cors: false },
});
