import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const { fileName } = req.query;
    if (!fileName) {
      return res.status(400).json({ error: 'File name required' });
    }
    const content = await kv.hget('writers-files', fileName);
    if (!content) {
      return res.status(404).json({ error: 'File not found' });
    }
    res.status(200).json({ content });
  }
}
