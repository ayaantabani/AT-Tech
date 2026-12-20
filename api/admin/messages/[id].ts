import type { VercelRequest, VercelResponse } from '@vercel/node';
import { prepareAdmin } from '../../_lib/admin.js';
import {
  applyCors,
  handlePreflight,
  readJsonBody,
  queryString,
  sendData,
  sendError,
} from '../../_lib/http.js';
import { isUuid } from '../../_lib/validation.js';

/** PATCH /api/admin/messages/:id  { isRead: boolean } - mark read/unread. */
async function markRead(req: VercelRequest, res: VercelResponse): Promise<void> {
  const context = await prepareAdmin(req, res, 'PATCH');
  if (!context) return;

  const id = queryString(req.query.id);
  if (!isUuid(id)) {
    sendError(res, 400, 'validation_failed', 'A valid message id is required.');
    return;
  }

  const body = readJsonBody(req);
  if (!body) {
    sendError(res, 400, 'invalid_json', 'The request body must be valid JSON.');
    return;
  }
  if (typeof body.isRead !== 'boolean') {
    sendError(res, 400, 'validation_failed', 'isRead must be true or false.');
    return;
  }

  const { data, error } = await context.supabase
    .from('contact_messages')
    .update({ is_read: body.isRead })
    .eq('id', id)
    .select('id, is_read')
    .maybeSingle();

  if (error) {
    console.error('Mark message failed', error);
    sendError(res, 500, 'database_error', 'The message could not be updated.');
    return;
  }
  if (!data) {
    sendError(res, 404, 'not_found', 'Message not found.');
    return;
  }

  sendData(res, 200, { message: data });
}

/** DELETE /api/admin/messages/:id - permanently delete a message. */
async function deleteMessage(req: VercelRequest, res: VercelResponse): Promise<void> {
  const context = await prepareAdmin(req, res, 'DELETE');
  if (!context) return;

  const id = queryString(req.query.id);
  if (!isUuid(id)) {
    sendError(res, 400, 'validation_failed', 'A valid message id is required.');
    return;
  }

  const { data, error } = await context.supabase
    .from('contact_messages')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) {
    console.error('Delete message failed', error);
    sendError(res, 500, 'database_error', 'The message could not be deleted.');
    return;
  }
  if (!data || data.length === 0) {
    sendError(res, 404, 'not_found', 'Message not found.');
    return;
  }

  sendData(res, 200, { deleted: true });
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  if (req.method === 'PATCH') return markRead(req, res);
  if (req.method === 'DELETE') return deleteMessage(req, res);

  applyCors(req, res);
  if (handlePreflight(req, res)) return;
  res.setHeader('Allow', 'PATCH, DELETE');
  sendError(res, 405, 'method_not_allowed', 'Use PATCH or DELETE for this endpoint.');
}
