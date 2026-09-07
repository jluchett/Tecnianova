import { asyncHandler } from '../../shared/middleware/asyncHandler.js';
import { createContact, listContacts, updateContactStatus } from './contact.service.js';

export const createContactHandler = asyncHandler(async (req, res) => {
  const contact = createContact(req.body);
  res.status(201).json({ success: true, data: contact });
});

export const listContactsHandler = asyncHandler(async (req, res) => {
  res.json({ success: true, data: listContacts() });
});

export const updateContactStatusHandler = asyncHandler(async (req, res) => {
  const contact = updateContactStatus(req.params.id, req.body.status);
  res.json({ success: true, data: contact });
});
