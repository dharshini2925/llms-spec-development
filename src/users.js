import axios from 'axios';

export async function fetchUsers(signal) {
  const response = await axios.get('https://jsonplaceholder.typicode.com/users', { signal });
  return response.data;
}
