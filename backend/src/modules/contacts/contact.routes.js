import { Router } from 'express';
import {
  createContactHandler,
  listContactsHandler,
  updateContactStatusHandler,
} from './contact.controller.js';

const router = Router();

router.post('/', createContactHandler);
router.get('/', listContactsHandler);
router.patch('/:id/status', updateContactStatusHandler);

export default router;
