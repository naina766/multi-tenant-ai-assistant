import { NextResponse } from 'next/server';
import { ChatService } from '@/lib/services/ChatService';
import { getCurrentUser } from '@/lib/auth';
import { sendMessageSchema } from '@/lib/validations';
import { z } from 'zod';

const paramsSchema = z.object({
  id: z.string().min(1),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const resolvedParams = await params;
    const { id } = paramsSchema.parse(resolvedParams);
    const body = await req.json();
    const { content } = sendMessageSchema.parse(body);

    const message = await ChatService.sendMessage(id, content, user._id.toString());
    return NextResponse.json({ message });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
