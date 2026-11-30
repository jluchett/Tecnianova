import { Router } from 'express';
import contactRoutes from '../modules/contacts/contact.routes.js';
import { checkDatabaseHealth } from '../shared/database/pool.js';
import { asyncHandler } from '../shared/middleware/asyncHandler.js';

const router = Router();

router.get(
  '/health',
  asyncHandler(async (req, res) => {
    const database = await checkDatabaseHealth();
    res.status(database === 'error' ? 503 : 200).json({
      success: database !== 'error',
      data: {
        status: database === 'error' ? 'degraded' : 'ok',
        service: 'tecnianova-api',
        database,
      },
    });
  })
);

router.use('/contacts', contactRoutes);

export default router;
