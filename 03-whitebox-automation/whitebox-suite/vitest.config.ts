import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    env: {
      NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon',
      SUPABASE_SERVICE_ROLE_KEY: 'service',
    },
    coverage: {
      provider: 'v8',
      include: ['src/lib/doku.ts', 'src/lib/supabase.ts', 'src/app/api/**/*.ts'],
      reporter: ['text', 'json-summary'],
    },
  },
});
