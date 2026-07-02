import { Express } from 'express';
import { logger } from './logger';

export function listRoutes(app: Express) {
  const routes: string[] = [];

  function extractRoutes(stack: any[], prefix: string = '') {
    for (const layer of stack) {
      if (layer.route) {
        const methods = Object.keys(layer.route.methods).join(', ').toUpperCase();
        routes.push(`${methods} ${prefix}${layer.route.path}`);
      } else if (layer.name === 'router' && layer.handle?.stack) {
        const match = layer.regexp?.source?.match(/^\^\\\/([^\\?]+)/);
        const routePrefix = match ? `${prefix}/${match[1]}` : prefix;
        extractRoutes(layer.handle.stack, routePrefix);
      }
    }
  }

  if (app._router?.stack) {
    extractRoutes(app._router.stack);
  }

  if (routes.length > 0) {
    logger.info({ routes }, 'Registered routes');
  }
}
