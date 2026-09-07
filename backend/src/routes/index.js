import { Router } from 'express';
import contactRoutes from '../modules/contacts/contact.routes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({
    success: true,
    data: { status: 'ok', service: 'tecnianova-api' },
  });
});

router.use('/contacts', contactRoutes);

export default router;
