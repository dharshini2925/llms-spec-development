import js from '@eslint/js';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  { ignores: ['dist/**', 'backend/target/**', 'backend/.mysql-data/**'] },
  js.configs.recommended,
  { ignores: ['src/**'], languageOptions: { globals: globals.node } },
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['src/**/*.test.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/**/*.jsx', 'src/**/*.test.js'],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { 'react-hooks': hooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  {
    files: ['src/**/*.jsx'],
    // The Vite JSX transform uses the React import when emitting createElement calls.
    rules: { 'no-unused-vars': ['error', { varsIgnorePattern: '^React$' }] },
  },
];
