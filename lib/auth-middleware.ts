import { NextRequest } from 'next/server';
import { verifyToken, getTokenFromHeader, JWTPayload } from './auth';

export interface AuthenticatedRequest extends NextRequest {
  user?: JWTPayload;
}

export function authenticate(request: NextRequest): JWTPayload | null {
  const authHeader = request.headers.get('authorization');
  const token = getTokenFromHeader(authHeader);
  
  if (!token) {
    return null;
  }
  
  return verifyToken(token);
}

export function requireAuth(request: NextRequest): { user: JWTPayload } | { error: string; status: number } {
  const user = authenticate(request);
  
  if (!user) {
    return { error: 'Unauthorized', status: 401 };
  }
  
  return { user };
}
