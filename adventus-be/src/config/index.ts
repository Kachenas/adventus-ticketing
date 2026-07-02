import dotenv from 'dotenv';
dotenv.config();

import type { AppConfig } from './types';

const env = process.env.APP_ENV || 'development';

let appConfig: AppConfig;

switch (env) {
  case 'production':
    appConfig = require('./prod').config;
    break;
  case 'staging':
    appConfig = require('./staging').config;
    break;
  default:
    appConfig = require('./dev').config;
}

export { appConfig };
