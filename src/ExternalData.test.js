import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('external data section renders while users are loading', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  try {
    const { default: ExternalData } = await server.ssrLoadModule('/src/ExternalData.jsx');
    assert.match(renderToString(React.createElement(ExternalData)), /Loading users/);
  } finally {
    await server.close();
  }
});
