import { NextResponse } from 'next/server';
import { ChatService } from '@/lib/services/ChatService';
import { getCurrentUser } from '@/lib/auth';
import { createConversationSchema } from '@/lib/validations';

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const conversations = await ChatService.getConversations(user.projectId.toString(), user._id.toString());
    return NextResponse.json({ conversations });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const { productInstanceId } = createConversationSchema.parse(body);

    const conv = await ChatService.createConversation(
      user.projectId.toString(),
      productInstanceId,
      user._id.toString()
    );
    return NextResponse.json({ conversation: conv });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
