import { NextResponse } from 'next/server';
import { ChatService } from '@/lib/services/ChatService';
import { getCurrentUser } from '@/lib/auth';
import { z } from 'zod';

const paramsSchema = z.object({
  id: z.string().min(1),
});

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const resolvedParams = await params;
  const { id } = paramsSchema.parse(resolvedParams);
  const conversation = await ChatService.getConversation(id, user._id.toString());
  
  if (!conversation) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ conversation });
}
