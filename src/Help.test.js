import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('help page renders its questions and links to existing sections', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const { default: Help } = await server.ssrLoadModule('/src/Help.jsx');
    const html = renderToString(React.createElement(Help));
    assert.match(html, /Frequently asked questions/);
    assert.match(html, /<details>/);
    for (const section of ['courses', 'registration', 'external-data', 'contact']) assert.ok(html.includes(`href="#${section}"`));
  } finally { await server.close(); }
});
