import jwt from 'jsonwebtoken';
import { parse } from 'cookie';

export function isAdmin(req) {
  try {
    const cookies = parse(req.headers.cookie || '');
    const token = cookies.admin_token;
    if (!token) return false;
    jwt.verify(token, process.env.ADMIN_SESSION_SECRET);
    return true;
  } catch {
    return false;
  }
}
