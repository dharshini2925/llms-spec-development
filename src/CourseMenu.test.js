import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('course menu exposes each stack and its relevant course links', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const { default: CourseMenu } = await server.ssrLoadModule('/src/CourseMenu.jsx');
    const html = renderToString(React.createElement(CourseMenu, { onSelect: () => {} }));
    for (const name of ['MEAN Stack', 'MERN Stack', 'Full Stack', 'Angular Fundamentals', 'React Fundamentals']) assert.ok(html.includes(name));
    assert.match(html, /aria-expanded="false"/);
    assert.match(html, /href="#courses"/);
  } finally { await server.close(); }
});
