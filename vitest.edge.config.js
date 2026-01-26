import { defineConfig } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

// https://vitejs.dev/config/
export default defineConfig( {
  test: {
    environment: 'edge-runtime',
    globals: true,
    include: ['**/*.test.ts', '**/*.test.tsx'],
    testTimeout: 55000,
    env: {
      CF_BASE_URL: 'https://mock.url',
      CF_TOKEN: 'mock-token',
    }
  },
} );
