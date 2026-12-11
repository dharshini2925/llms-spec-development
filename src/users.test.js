import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import { fetchUsers } from './users.js';

test('fetchUsers requests the user endpoint and returns its response', async () => {
  const original = axios.defaults.adapter;
  const expected = [{ id: 1, name: 'Example' }];
  axios.defaults.adapter = async config => {
    assert.equal(config.url, 'https://jsonplaceholder.typicode.com/users');
    return { data: expected, status: 200, statusText: 'OK', headers: {}, config };
  };
  try { assert.deepEqual(await fetchUsers(), expected); }
  finally { axios.defaults.adapter = original; }
});
