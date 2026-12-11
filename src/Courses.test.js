import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('stack selector renders and maps courses to their relevant stacks', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const { default: Courses, coursesForStack } = await server.ssrLoadModule('/src/Courses.jsx');
    const html = renderToString(React.createElement(Courses, { stack: 'MEAN Stack', setStack: () => {} }));
    for (const stack of ['MEAN Stack', 'MERN Stack', 'Full Stack']) assert.ok(html.includes(stack));
    assert.match(html, /aria-pressed="true"/);
    assert.match(html, /MongoDB, Express, Angular and Node.js/);
    assert.match(renderToString(React.createElement(Courses, { stack: 'MERN Stack', setStack: () => {} })), /MongoDB, Express, React and Node.js/);
    const selected = coursesForStack('MEAN Stack')[0];
    const selectedHtml = renderToString(React.createElement(Courses, { stack: 'MEAN Stack', setStack: () => {}, selectedCourse: selected }));
    assert.ok(selectedHtml.includes('SELECTED COURSE')) ;
    assert.ok(selectedHtml.includes(selected.description));
    const titles = stack => coursesForStack(stack).map(course => course.title);
    assert.ok(titles('MEAN Stack').includes('Angular Fundamentals'));
    assert.ok(!titles('MEAN Stack').includes('React Fundamentals'));
    assert.ok(titles('MERN Stack').includes('React Fundamentals'));
    assert.ok(!titles('MERN Stack').includes('Angular Fundamentals'));
    assert.ok(titles('Full Stack').includes('Angular Fundamentals'));
    assert.ok(titles('Full Stack').includes('React Fundamentals'));
    assert.ok(titles('MEAN Stack').includes('Node.js & Express Essentials'));
  } finally { await server.close(); }
});
