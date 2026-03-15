import { IUser } from '../models/User';

export interface LoginUser {
  token: string; // UUID token
  userId: number;
  username: string;
  user: IUser;
  permissions: Set<string>;
  roles?: any[];
  deptId?: number;
  ipaddr: string;
  loginLocation: string;
  browser: string;
  os: string;
  loginTime: number;
  expireTime: number;
}

export const createLoginUser = (
  user: IUser,
  token: string,
  ipaddr: string,
  loginLocation: string,
  browser: string,
  os: string
): LoginUser => {
  const now = Date.now();
  const expireTime = now + (7 * 24 * 60 * 60 * 1000); // 7 days

  return {
    '@type': 'com.ruoyi.common.core.domain.model.LoginUser',
    token,
    userId: user.userId,
    username: user.userName,
    user: user,
    permissions: new Set(user.permissions || ['*:*:*']),
    roles: user.roles,
    deptId: user.deptId,
    ipaddr,
    loginLocation,
    browser,
    os,
    loginTime: now,
    expireTime,
  } as any;
};
