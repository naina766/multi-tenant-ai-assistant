import ConversationPage from '@/components/ConversationPage';

export default async function ConversationDetailPage({ params }: { params: Promise<{ slug: string; conversationId: string }> }) {
  const { slug, conversationId } = await params;

  if (!slug || !conversationId) {
    return <div className="p-8 text-red-700">Invalid conversation route.</div>;
  }

  return <ConversationPage slug={slug} conversationId={conversationId} />;
}
