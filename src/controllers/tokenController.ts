import { Request, Response } from 'express';
import { TokenService } from '../services/tokenService';

/**
 * Get all login tokens (admin only)
 */
export const getAllTokens = async (req: Request, res: Response): Promise<void> => {
  try {
    const tokens = await TokenService.getAllTokens();
    
    // Format response similar to RuoYi
    const formattedTokens = tokens.map(loginUser => ({
      cacheKey: loginUser.token,
      cacheValue: {
        '@type': 'com.ruoyi.common.core.domain.model.LoginUser',
        browser: loginUser.browser,
        deptId: loginUser.deptId,
        expireTime: loginUser.expireTime,
        ipaddr: loginUser.ipaddr,
        loginLocation: loginUser.loginLocation,
        loginTime: loginUser.loginTime,
        os: loginUser.os,
        permissions: Array.from(loginUser.permissions),
        token: loginUser.token,
        userId: loginUser.userId,
        username: loginUser.username,
        user: loginUser.user,
        roles: loginUser.roles
      }
    }));
    
    res.json({
      '@type': 'com.alibaba.fastjson.JSONObject',
      data: formattedTokens,
      total: formattedTokens.length
    });
  } catch (error: any) {
    console.error('Error getting tokens:', error);
    res.status(500).json({ error: 'Failed to get tokens', message: error.message });
  }
};

/**
 * Get token details
 */
export const getTokenDetails = async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.params.token as string;
    
    const loginUser = await TokenService.getTokenDetails(token);
    
    if (!loginUser) {
      res.status(404).json({ error: 'Token not found' });
      return;
    }
    
    res.json({
      '@type': 'com.ruoyi.common.core.domain.model.LoginUser',
      browser: loginUser.browser,
      deptId: loginUser.deptId,
      expireTime: loginUser.expireTime,
      ipaddr: loginUser.ipaddr,
      loginLocation: loginUser.loginLocation,
      loginTime: loginUser.loginTime,
      os: loginUser.os,
      permissions: Array.from(loginUser.permissions),
      token: loginUser.token,
      userId: loginUser.userId,
      username: loginUser.username,
      user: loginUser.user,
      roles: loginUser.roles
    });
  } catch (error: any) {
    console.error('Error getting token details:', error);
    res.status(500).json({ error: 'Failed to get token details', message: error.message });
  }
};

/**
 * Force logout (delete token)
 */
export const forceLogout = async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.params.token as string;
    
    await TokenService.deleteToken(token);
    
    res.json({ message: 'Token deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting token:', error);
    res.status(500).json({ error: 'Failed to delete token', message: error.message });
  }
};

/**
 * Logout all sessions for a user
 */
export const logoutUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.userId as string;
    
    await TokenService.deleteUserTokens(userId);
    
    res.json({ message: 'All user tokens deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting user tokens:', error);
    res.status(500).json({ error: 'Failed to delete user tokens', message: error.message });
  }
};
