import { defineConfig, mergeConfig } from 'vitest/config';
import baseConfig from '@jira-starter/config-vitest';

export default mergeConfig(
  baseConfig,
  defineConfig({
    // Additional config if needed
  })
);
