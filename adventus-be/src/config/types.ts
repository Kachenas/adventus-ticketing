import { z } from 'zod/v4';

export const configSchema = z.object({
  env: z.enum(['development', 'staging', 'production']),

  // Server
  PORT: z.preprocess((v) => (v === '' || v === undefined ? undefined : Number(v)), z.number().default(4000)),

  // App-related
  FRONT_URL: z.string().url().optional(),

  // Database
  DATABASE_URL: z.string(),

  // Logging
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug']).default('info'),
});

export type AppConfig = z.infer<typeof configSchema>;
