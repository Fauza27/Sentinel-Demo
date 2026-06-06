import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import pluginReact from 'eslint-plugin-react';
import { defineConfig } from 'eslint/config';
import daStyle from 'eslint-config-dicodingacademy';

export default defineConfig([
  daStyle,
  { files: ['**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'], plugins: { js }, extends: ['js/recommended'], languageOptions: { globals: globals.browser } },
  tseslint.configs.recommended,
  pluginReact.configs.flat.recommended,
  {
    rules: {
      'linebreak-style': 'off',
      'camelcase': 'off', // Backend API uses snake_case
      'react/react-in-jsx-scope': 'off', // React 17+ JSX transform
      'react/prop-types': 'off', // TypeScript handles prop validation
      '@typescript-eslint/no-explicit-any': 'warn', // Allow any with warning for gradual typing
      'react/no-unescaped-entities': 'off',
      'react/no-unknown-property': [
        'error',
        {
          'ignore': [
            'args',
            'roughness',
            'metalness',
            'wireframe',
            'attach',
            'object',
            'intensity',
            'position',
            'rotation',
            'scale',
            'castShadow',
            'receiveShadow',
            'geometry',
            'material',
            'transparent',
            'opacity',
            'side',
            'map',
            'emissive',
            'emissiveIntensity',
            'dispose'
          ]
        }
      ]
    },
  },
]);
