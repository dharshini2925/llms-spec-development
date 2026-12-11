import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { indexPdf, searchPdf } from './pdf-index.mjs';

const index = await indexPdf(fileURLToPath(new URL('../LMSPrd.pdf', import.meta.url)));

test('PDF search keeps page citations and the draft price qualification', () => {
  const [passage] = searchPdf(index, 'How much does React Fundamentals cost?');
  assert.equal(passage.page, 2);
  assert.match(passage.text, /React Fundamentals INR 2,499/);
  assert.match(passage.text, /examples, not approved offers/);
});

test('PDF search handles phrasing about scope and password resets', () => {
  const [scope] = searchPdf(index, 'Does the LMS support live classes?');
  assert.equal(scope.page, 2);
  assert.match(scope.text, /Out of scope: Live classes/);
  const [accounts] = searchPdf(index, 'Can I reset my password?');
  assert.equal(accounts.page, 2);
  assert.match(accounts.text, /request a password reset/);
});

test('PDF search rejects unsupported questions with and without overlapping terms', () => {
  assert.deepEqual(searchPdf(index, 'What is the capital of France?'), []);
  assert.deepEqual(searchPdf(index, 'What is the price of chocolate?'), []);
  assert.deepEqual(searchPdf(index, 'Which payment provider was selected?'), []);
});

test('PDF search answers common project questions with the relevant document sections', () => {
  const cases = [
    ['What is this LMS project about?', 1, /Build a professional, responsive learning management system/],
    ['What are the main features of the LMS?', 2, /In scope: Responsive catalog/],
    ['What is the MVP scope?', 2, /In scope: Responsive catalog/],
    ['What courses are available?', 2, /React Fundamentals INR 2,499[\s\S]*JavaScript for Web Developers INR 1,999/],
    ['How does enrollment work?', 2, /only after server-side confirmation/],
    ['What happens when a payment fails?', 4, /failed or canceled payment grants no access/],
    ['Is there a mobile app?', 2, /Out of scope:.*native mobile apps/],
  ];
  for (const [question, expectedPage, expectedText] of cases) {
    const [passage] = searchPdf(index, question);
    assert.equal(passage?.page, expectedPage, question);
    assert.match(passage.text, expectedText, question);
  }
});

test('PDF search combines evidence for a question with two distinct parts', () => {
  const answers = searchPdf(index, 'When can learners unlock a course after paying, and what if they are billed twice?');
  assert.deepEqual(answers.map(answer => answer.page), [2, 4]);
  assert.match(answers[0].text, /only after server-side confirmation/);
  assert.match(answers[1].text, /Duplicate payment notifications/);
  const learner = searchPdf(index, 'How can learners keep their progress across visits and what happens to their access when a course is unpublished?');
  assert.deepEqual(learner.map(answer => answer.page), [2, 4]);
  assert.match(learner[0].text, /Save progress and restore it on the next visit/);
  assert.match(learner[1].text, /enrolled learners retain access/);
});

test('PDF search can compare named courses using their draft prices', () => {
  const answers = searchPdf(index, 'Compare the price and level of React Fundamentals and Node.js Express Essentials.');
  assert.match(answers[0].text, /React Fundamentals INR 2,499 Beginner/);
  assert.match(answers[1].text, /Node\.js and Express Essentials INR 2,999 Beginner/);
  assert.ok(answers.every(answer => answer.page === 2));
  const [cheaper] = searchPdf(index, 'Which is cheaper, Node.js and Express Essentials or React Fundamentals?');
  assert.match(cheaper.text, /^Lowest example price\nReact Fundamentals INR 2,499/);
});

test('PDF search finds the cheapest and most expensive courses across the example catalog', () => {
  const cheapest = searchPdf(index, 'which is the cheapest course');
  assert.equal(cheapest.length, 1);
  assert.equal(cheapest[0].page, 2);
  assert.match(cheapest[0].text, /^Lowest example price\nJavaScript for Web Developers INR 1,999/);
  assert.match(cheapest[0].text, /examples, not approved offers/);
  const [mostExpensive] = searchPdf(index, 'What is the most expensive course?');
  assert.match(mostExpensive.text, /^Highest example price\nFull-Stack Web Development INR 5,999/);
  assert.deepEqual(searchPdf(index, 'What is the cheapest course in Canada?'), []);
});

test('PDF search resolves supported follow-ups without treating prior questions as facts', () => {
  const [answer] = searchPdf(index, 'What if it is declined?', 'When do users get course access after paying?');
  assert.equal(answer?.page, 4);
  assert.match(answer.text, /failed or canceled payment grants no access/);
  const [price] = searchPdf(index, 'How much does it cost?', 'Tell me about React Fundamentals');
  assert.match(price.text, /React Fundamentals INR 2,499/);
  assert.deepEqual(searchPdf(index, 'What if it is declined in Canada?', 'When do users get course access after paying?'), []);
  assert.deepEqual(searchPdf(index, 'How does enrollment work, and what is the capital of France?'), []);
});
