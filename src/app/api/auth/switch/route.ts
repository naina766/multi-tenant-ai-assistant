import { NextResponse } from 'next/server';
import { switchUserSchema } from '@/lib/validations';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId } = switchUserSchema.parse(body);

    const response = NextResponse.json({ success: true });
    response.cookies.set('mock_user_id', userId, { path: '/' });

    return response;
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
