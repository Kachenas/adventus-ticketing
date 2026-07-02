import { configSchema, AppConfig } from './types';

export function defineConfig(overrides: Record<string, unknown>): AppConfig {
  const merged = { ...process.env, ...overrides };
  const result = configSchema.safeParse(merged);

  if (!result.success) {
    console.error('Config validation failed:');
    console.error(result.error.format());
    process.exit(1);
  }

  return result.data;
}
