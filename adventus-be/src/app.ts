import express from 'express';
import { securityMiddleware } from './middlewares/security';
import { errorHandler } from './middlewares/errorHandler';
import router from './routes';

const app = express();

app.use(securityMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_, res) =>
  res.json({ status: 'ok' })
);

app.use('/api', router);

app.use(errorHandler);

export { app };
