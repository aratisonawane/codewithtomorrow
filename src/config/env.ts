import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().url({ message: 'DATABASE_URL must be a valid URL' }),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('15m'),
  SESSION_TTL_MINUTES: z.coerce.number().default(60),
  REFRESH_COOKIE_NAME: z.string().default('sid'),
  COOKIE_DOMAIN: z.string().optional(),
  CLIENT_ORIGIN: z.string().optional()
});

const env = envSchema.parse(process.env);

export const config = {
  env: env.NODE_ENV,
  port: env.PORT,
  jwt: {
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN
  },
  session: {
    ttlMinutes: env.SESSION_TTL_MINUTES
  },
  cookie: {
    name: env.REFRESH_COOKIE_NAME,
    domain: env.COOKIE_DOMAIN,
    secure: env.NODE_ENV === 'production'
  },
  cors: {
    origin: env.CLIENT_ORIGIN ?? '*'
  },
  database: {
    url: env.DATABASE_URL
  }
} as const;

