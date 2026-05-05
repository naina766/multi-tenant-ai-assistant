"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { fetcher } from '@/lib/fetcher';

type ConversationDetail = {
  _id: string;
  title: string;
  productInstance?: {
    name: string;
    type: string;
    integrations: { shopify: boolean; crm: boolean };
  };
  messages: { role: string; content: string; timestamp: string; steps?: string[] }[];
};

type ConversationResponse = {
  conversation: ConversationDetail;
};

export default function ConversationPage({ slug, conversationId }: { slug: string; conversationId: string }) {
  const [draft, setDraft] = useState('');
  const queryClient = useQueryClient();
  const router = useRouter();

  const conversationQuery = useQuery<ConversationResponse>({
    queryKey: ['conversation', conversationId],
    queryFn: () => fetcher(`/api/chat/conversations/${conversationId}`),
  });

  const sendMessage = useMutation({
    mutationFn: async (content: string) => {
      return fetcher(`/api/chat/conversations/${conversationId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
    },
    onSuccess: () => {
      setDraft('');
      queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  const conversation = conversationQuery.data?.conversation;

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-4 py-10 sm:px-6" data-testid="conversation-page">
      <div className="mb-6 flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between" data-testid="conversation-header">
        <div>
          <Link href={`/project/${slug}`} className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
            ← Back to project
          </Link>
          <h1 className="mt-3 text-3xl font-semibold text-zinc-900">{conversation?.title ?? 'Conversation'}</h1>
          {conversation ? (
            <p className="mt-2 text-sm text-zinc-600">
              Assistant: {conversation.productInstance?.name ?? 'Unknown assistant'} • {conversation.productInstance?.type ?? 'Unknown style'}
            </p>
          ) : null}
        </div>
        <button
          className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
          onClick={() => router.push(`/project/${slug}`)}
        >
          Project home
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_0.9fr]">
        <main className="space-y-6" data-testid="messages-main">
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm" data-testid="messages-container">
            {conversationQuery.isLoading ? (
              <p className="text-sm text-zinc-600">Loading conversation…</p>
            ) : conversationQuery.isError ? (
              <p className="text-sm text-red-600">Unable to load conversation.</p>
            ) : conversation ? (
              <div className="space-y-4">
                {conversation.messages.map((message, index) => (
                  <div
                    key={`${message.role}-${index}`}
                    className={`rounded-3xl p-4 ${message.role === 'user' ? 'bg-zinc-100 self-end text-zinc-900' : message.role === 'assistant' ? 'bg-zinc-900 text-white' : 'bg-zinc-200 text-zinc-900'}`}
                  >
                    <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">{message.role}</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7">{message.content}</p>
                    {sendMessage.isPending && message.steps?.length ? (
                      <div className="mt-3 space-y-2 rounded-3xl border border-zinc-200 bg-zinc-950/5 p-3 text-xs text-zinc-600">
                        {message.steps.map((step, stepIndex) => (
                          <p key={stepIndex}>• {step}</p>
                        ))}
                      </div>
                    ) : null}
                    <p className="mt-3 text-[11px] text-zinc-500">{new Date(message.timestamp).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-zinc-600">No messages yet.</p>
            )}
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm" data-testid="message-input-form">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!draft.trim()) return;
                sendMessage.mutate(draft.trim());
              }}
              className="space-y-4"
            >
              <label className="block text-sm font-medium text-zinc-900">Send a message</label>
              <textarea
                className="w-full rounded-3xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-900 outline-none transition focus:border-zinc-900 focus:bg-white"
                rows={4}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ask your assistant something..."
              />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-zinc-500">
                  Integrations: {conversation?.productInstance?.integrations.shopify ? 'Shopify' : 'Shopify off'}, {conversation?.productInstance?.integrations.crm ? 'CRM' : 'CRM off'}
                </p>
                <button
                  type="submit"
                  disabled={sendMessage.isPending || !draft.trim()}
                  className="rounded-full bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
                >
                  {sendMessage.isPending ? 'Sending…' : 'Send message'}
                </button>
              </div>
              {sendMessage.isError ? <p className="text-sm text-red-600">Unable to send your message right now.</p> : null}
            </form>
          </div>
        </main>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">Assistant details</h2>
            {conversation ? (
              <div className="mt-4 space-y-3 text-sm text-zinc-700">
                <p><span className="font-semibold text-zinc-900">Style:</span> {conversation.productInstance?.type ?? 'Unknown'}</p>
                <p><span className="font-semibold text-zinc-900">Shopify:</span> {conversation.productInstance?.integrations.shopify ? 'Enabled' : 'Disabled'}</p>
                <p><span className="font-semibold text-zinc-900">CRM:</span> {conversation.productInstance?.integrations.crm ? 'Enabled' : 'Disabled'}</p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-zinc-600">Conversation details will appear here after loading.</p>
            )}
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-6 text-sm leading-7 text-zinc-700 shadow-sm">
            <p className="font-semibold text-zinc-900">Integration hints</p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>Ask about order status when Shopify is enabled.</li>
              <li>Ask about leads or customer records when CRM is enabled.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
