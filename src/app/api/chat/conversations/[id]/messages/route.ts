import { NextResponse } from 'next/server';
import { ChatService } from '@/lib/services/ChatService';
import { getCurrentUser } from '@/lib/auth';
import { sendMessageSchema } from '@/lib/validations';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const resolvedParams = await params;
    const body = await req.json();
    const { content } = sendMessageSchema.parse(body);

    const message = await ChatService.sendMessage(resolvedParams.id, content, user._id.toString());
    return NextResponse.json({ message });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
