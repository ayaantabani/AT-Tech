import type { VercelRequest, VercelResponse } from '@vercel/node';
import { prepareAdmin } from '../_lib/admin.js';
import { sendData } from '../_lib/http.js';

/** GET /api/admin/me - confirms the signed-in account is an authorized admin. */
export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  const context = await prepareAdmin(req, res, 'GET');
  if (!context) return;

  sendData(res, 200, {
    user: { email: context.admin.email },
    role: 'admin',
  });
}
