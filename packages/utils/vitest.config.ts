import { defineConfig, mergeConfig } from 'vitest/config';
import baseConfig from '@jira-starter/config-vitest';

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      coverage: {
        thresholds: {
          lines: 100,
          functions: 100,
          branches: 100,
          statements: 100,
        },
      },
    },
  })
);
