import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const files = await kv.hgetall('writers-files');
    res.status(200).json(files || {});
  }
}
