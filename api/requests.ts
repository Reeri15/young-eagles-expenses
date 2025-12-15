import type { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method === 'GET') {
    return res.status(200).json([
      {
        id: 1,
        firstName: 'Demo',
        lastName: 'User',
        amount: 250,
        reason: 'Test expense'
      }
    ]);
  }

  if (req.method === 'POST') {
    return res.status(201).json({ message: 'Request saved' });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
