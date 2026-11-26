import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import catalogRoutes from '../modules/catalog/catalog.routes';
import providersRoutes from '../modules/providers/providers.routes';
import requestsRoutes from '../modules/requests/requests.routes';
import reviewsRoutes from '../modules/reviews/reviews.routes';

const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'servicios-san-antonio-api',
    timestamp: new Date().toISOString(),
  });
});

apiRouter.use('/auth', authRoutes);
apiRouter.use('/catalog', catalogRoutes);
apiRouter.use('/providers', providersRoutes);
apiRouter.use('/requests', requestsRoutes);
apiRouter.use('/reviews', reviewsRoutes);

export default apiRouter;
