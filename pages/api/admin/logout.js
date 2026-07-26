import { serialize } from 'cookie';

export default function handler(req, res) {
  res.setHeader('Set-Cookie', serialize('admin_token', '', { path: '/', maxAge: 0 }));
  res.status(200).json({ success: true });
}
