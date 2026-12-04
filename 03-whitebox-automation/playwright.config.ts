import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  timeout: 90000, // situs live dapat lambat pada pemuatan pertama
  expect: { timeout: 15000 },
});
