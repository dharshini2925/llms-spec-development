import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('homepage registration localizes form labels while preserving course values', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const { selectLanguage } = await server.ssrLoadModule('/src/i18n.js');
    const { default: Registration } = await server.ssrLoadModule('/src/Registration.jsx');
    const registration = React.createElement(Registration);
    assert.match(renderToString(registration), /Choose a course/);

    for (const [locale, caption, mean] of [
      ['fr', 'Choisir un cours', 'Stack MEAN'],
      ['ja', 'コースを選択', 'MEAN スタック'],
    ]) {
      selectLanguage(locale);
      const html = renderToString(registration);
      assert.ok(html.includes(caption));
      assert.ok(html.includes(`<option value="MEAN Stack">${mean}</option>`));
    }
  } finally {
    await server.close();
  }
});
