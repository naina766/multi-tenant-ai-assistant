import { NextResponse } from 'next/server';
import { UserService } from '@/lib/services/UserService';

export async function GET() {
  const users = await UserService.getAllUsers();
  return NextResponse.json({ users });
}
