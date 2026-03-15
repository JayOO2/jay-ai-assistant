import { Request, Response, NextFunction } from 'express';
import { TokenService } from '../services/tokenService';
import { LoginUser } from '../models/LoginUser';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: LoginUser;
      token?: string;
    }
  }
}

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.headers.authorization?.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    // Get login user from cache
    const loginUser = await TokenService.getLoginUser(token);

    if (!loginUser) {
      res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }

    // Check if token is expired
    if (Date.now() > loginUser.expireTime) {
      await TokenService.deleteToken(token);
      res.status(401).json({ error: 'Token expired' });
      return;
    }

    // Refresh token expiry on each request (sliding expiration)
    await TokenService.refreshToken(token);

    req.user = loginUser;
    req.token = token;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Super admin has access to everything
    if (req.user.user.admin) {
      next();
      return;
    }

    if (!roles.includes(req.user.user.role)) {
      res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
      return;
    }

    next();
  };
};

/**
 * Check if user has specific permission
 */
export const checkPermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Super admin (*:*:*) has all permissions
    if (req.user.permissions.has('*:*:*')) {
      next();
      return;
    }

    // Check specific permission
    if (!req.user.permissions.has(permission)) {
      res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
      return;
    }

    next();
  };
};

/**
 * Check if user is admin or hotel manager
 */
export const isAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const role = req.user.user.role;
  if (role === 'admin' || role === 'hotel_manager' || req.user.user.admin) {
    next();
    return;
  }

  res.status(403).json({ error: 'Forbidden: Admin access required' });
};

