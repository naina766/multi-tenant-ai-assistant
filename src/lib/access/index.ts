import { IUser } from '../db/models/User';

export function canAccessAdmin(user: IUser | null): boolean {
  return user?.role === 'ADMIN';
}

export function canAccessProject(user: IUser | null, projectId: string): boolean {
  if (!user) return false;
  return user.projectId.toString() === projectId.toString();
}
