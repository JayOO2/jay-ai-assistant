import { v4 as uuidv4 } from 'uuid';
import { LoginUser, createLoginUser } from '../models/LoginUser';
import { IUser } from '../models/User';
import LoginToken from '../models/LoginToken';
import useragent from 'useragent';
import geoip from 'geoip-lite';

const TOKEN_EXPIRY_DAYS = 7;

export class TokenService {
  /**
   * Create a new login token and store in MongoDB
   */
  static async createToken(user: IUser, userAgent: string, ip: string): Promise<string> {
    const token = uuidv4();
    
    // Parse user agent
    const agent = useragent.parse(userAgent);
    const browser = `${agent.family} ${agent.major || ''}`.trim();
    const os = `${agent.os.family} ${agent.os.major || ''}`.trim();
    
    // Get location from IP
    const geo = geoip.lookup(ip);
    const loginLocation = geo 
      ? `${geo.country} ${geo.city || ''}`.trim()
      : 'Unknown';
    
    // Create LoginUser object
    const loginUser = createLoginUser(
      user,
      token,
      ip,
      loginLocation,
      browser,
      os
    );
    
    // Calculate expiry time
    const expireTime = new Date();
    expireTime.setDate(expireTime.getDate() + TOKEN_EXPIRY_DAYS);
    
    // Store in MongoDB
    await LoginToken.create({
      token,
      userId: user.userId?.toString() || user._id.toString(),
      userName: user.userName,
      nickName: user.nickName,
      ipaddr: ip,
      loginLocation,
      browser,
      os,
      loginTime: new Date(),
      expireTime,
      permissions: Array.from(loginUser.permissions || []),
      roles: user.roles || [],
      user: {
        userId: user.userId,
        userName: user.userName,
        nickName: user.nickName,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role,
        admin: user.admin,
        deptId: user.deptId,
        dept: user.dept
      }
    });
    
    return token;
  }

  /**
   * Get login user by token from MongoDB
   */
  static async getLoginUser(token: string): Promise<LoginUser | null> {
    try {
      const loginToken = await LoginToken.findOne({ 
        token,
        expireTime: { $gt: new Date() }
      });
      
      if (!loginToken) {
        return null;
      }
      
      // Convert to LoginUser format
      const loginUser: LoginUser = {
        userId: parseInt(loginToken.userId),
        username: loginToken.userName,
        token: loginToken.token,
        loginTime: loginToken.loginTime.getTime(),
        expireTime: loginToken.expireTime.getTime(),
        ipaddr: loginToken.ipaddr,
        loginLocation: loginToken.loginLocation,
        browser: loginToken.browser,
        os: loginToken.os,
        permissions: new Set(loginToken.permissions),
        roles: loginToken.roles,
        deptId: loginToken.user?.deptId,
        user: loginToken.user
      };
      
      // Refresh expiry time (sliding expiration)
      const newExpireTime = new Date();
      newExpireTime.setDate(newExpireTime.getDate() + TOKEN_EXPIRY_DAYS);
      await LoginToken.updateOne(
        { token },
        { $set: { expireTime: newExpireTime } }
      );
      
      return loginUser;
    } catch (error) {
      console.error('Error getting login user:', error);
      return null;
    }
  }

  /**
   * Delete a token
   */
  static async deleteToken(token: string): Promise<void> {
    await LoginToken.deleteOne({ token });
  }

  /**
   * Delete all tokens for a user
   */
  static async deleteUserTokens(userId: string): Promise<void> {
    await LoginToken.deleteMany({ userId: userId.toString() });
  }

  /**
   * Get all login tokens (for admin)
   */
  static async getAllTokens(): Promise<LoginUser[]> {
    const tokens = await LoginToken.find({ 
      expireTime: { $gt: new Date() } 
    }).sort({ loginTime: -1 });
    
    return tokens.map(token => ({
      userId: parseInt(token.userId),
      username: token.userName,
      token: token.token,
      loginTime: token.loginTime.getTime(),
      expireTime: token.expireTime.getTime(),
      ipaddr: token.ipaddr,
      loginLocation: token.loginLocation,
      browser: token.browser,
      os: token.os,
      permissions: new Set(token.permissions),
      roles: token.roles,
      deptId: token.user?.deptId,
      user: token.user
    }));
  }

  /**
   * Get token details
   */
  static async getTokenDetails(token: string): Promise<LoginUser | null> {
    return await this.getLoginUser(token);
  }

  /**
   * Refresh token (update expiry time)
   */
  static async refreshToken(token: string): Promise<void> {
    const newExpireTime = new Date();
    newExpireTime.setDate(newExpireTime.getDate() + TOKEN_EXPIRY_DAYS);
    await LoginToken.updateOne(
      { token },
      { $set: { expireTime: newExpireTime } }
    );
  }

  /**
   * Cleanup expired tokens (can be called periodically)
   */
  static async cleanupExpiredTokens(): Promise<void> {
    await LoginToken.deleteMany({ 
      expireTime: { $lt: new Date() } 
    });
  }
}

// Run cleanup every hour
setInterval(() => {
  TokenService.cleanupExpiredTokens().catch(err => 
    console.error('Error cleaning up tokens:', err)
  );
}, 60 * 60 * 1000);
