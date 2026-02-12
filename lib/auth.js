import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}

export function generateToken(user) {
  return jwt.sign(
    { 
      id: user._id.toString(), 
      email: user.email, 
      role: user.role,
      forcePasswordChange: user.forcePasswordChange 
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

export function getTokenFromRequest(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

export function authenticateRequest(request) {
  const token = getTokenFromRequest(request);
  if (!token) {
    return { authenticated: false, user: null };
  }
  
  const decoded = verifyToken(token);
  if (!decoded) {
    return { authenticated: false, user: null };
  }
  
  return { authenticated: true, user: decoded };
}

export function requireAuth(request) {
  const auth = authenticateRequest(request);
  if (!auth.authenticated) {
    throw new Error('Unauthorized');
  }
  return auth.user;
}

export function requireAdmin(request) {
  const user = requireAuth(request);
  if (user.role !== 'admin') {
    throw new Error('Admin access required');
  }
  return user;
}