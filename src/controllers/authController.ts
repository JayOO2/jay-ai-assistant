import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { TokenService } from '../services/tokenService';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { firstName, lastName, email, phone, password, role, nickName, userName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ error: 'User already exists with this email' });
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user with role (defaults to 'customer' if not provided)
    const user = new User({
      firstName,
      lastName,
      nickName: nickName || `${firstName} ${lastName}`,
      userName: userName || email.split('@')[0],
      email,
      phone,
      password: hashedPassword,
      role: role || 'customer',
    });

    await user.save();

    // Get user agent and IP
    const userAgent = req.headers['user-agent'] || 'Unknown';
    const ip = (req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || '').split(',')[0].trim();

    // Generate UUID token and store in cache
    const token = await TokenService.createToken(user, userAgent, ip);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        userId: user.userId,
        id: user._id,
        userName: user.userName,
        nickName: user.nickName,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        admin: user.admin,
        permissions: user.permissions,
        roles: user.roles,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Registration failed', details: error.message });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Check if user is disabled
    if (user.status === '1') {
      res.status(403).json({ error: 'Account is disabled' });
      return;
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Get user agent and IP
    const userAgent = req.headers['user-agent'] || 'Unknown';
    const ip = (req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || '').split(',')[0].trim();

    // Update last login info
    user.loginIp = ip;
    user.loginDate = new Date();
    await user.save();

    // Generate UUID token and store in cache
    const token = await TokenService.createToken(user, userAgent, ip);

    res.json({
      message: 'Login successful',
      token,
      user: {
        userId: user.userId,
        id: user._id,
        userName: user.userName,
        nickName: user.nickName,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role,
        admin: user.admin,
        permissions: user.permissions,
        roles: user.roles,
        deptId: user.deptId,
        dept: user.dept,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Login failed', details: error.message });
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (token) {
      await TokenService.deleteToken(token);
    }

    res.json({ message: 'Logout successful' });
  } catch (error: any) {
    res.status(500).json({ error: 'Logout failed', details: error.message });
  }
};


export const getProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    // User data is already in req.user from the LoginUser object
    if (!req.user || !req.user.user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ user: req.user.user });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch profile', details: error.message });
  }
};














