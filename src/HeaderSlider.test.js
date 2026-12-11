import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('featured slider renders course details and navigates all four slides with wraparound', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const { default: HeaderSlider, nextSlide } = await server.ssrLoadModule('/src/HeaderSlider.jsx');
    const html = renderToString(React.createElement(HeaderSlider));
    assert.match(html, /React Fundamentals/);
    assert.match(html, /Previous slide/);
    assert.match(html, /Next slide/);
    assert.match(html, /React Fundamentals illustration/);
    let index = 0;
    for (const expected of [1, 2, 3, 0]) { index = nextSlide(index, 1); assert.equal(index, expected); }
    assert.equal(nextSlide(0, -1), 3);
  } finally { await server.close(); }
});
