import { cookies } from 'next/headers';
import dbConnect from './db/mongoose';
import { User, IUser } from './db/models/User';

export async function getCurrentUser(): Promise<IUser | null> {
  await dbConnect();
  const cookieStore = await cookies();
  const userId = cookieStore.get('mock_user_id')?.value;
  
  if (!userId) return null;
  
  try {
    const user = await User.findById(userId);
    return user;
  } catch (error) {
    return null;
  }
}
