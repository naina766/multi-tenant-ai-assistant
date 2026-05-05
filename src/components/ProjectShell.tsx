"use client";

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { fetcher } from '@/lib/fetcher';

type ProductInstance = {
  _id: string;
  name: string;
  type: string;
  integrations: { shopify: boolean; crm: boolean };
};

type ConversationSummary = {
  _id: string;
  title: string;
  updatedAt: string;
  productInstanceId: string;
};

type ProjectResponse = {
  project: { name: string; slug: string };
  productInstances: ProductInstance[];
  isAdmin: boolean;
};

type ConversationsResponse = {
  conversations: ConversationSummary[];
};

export default function ProjectShell({ slug }: { slug: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);

  const projectQuery = useQuery<ProjectResponse>({
    queryKey: ['project', slug],
    queryFn: () => fetcher(`/api/projects/${slug}`),
  });
  const conversationsQuery = useQuery<ConversationsResponse>({
    queryKey: ['conversations'],
    queryFn: () => fetcher('/api/chat/conversations'),
  });

  const createConversation = useMutation({
    mutationFn: async (productInstanceId: string) => {
      return fetcher('/api/chat/conversations', {
        method: 'POST',
        body: JSON.stringify({ productInstanceId }),
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      router.push(`/project/${slug}/conversations/${data.conversation._id}`);
    },
  });

  const productInstances = projectQuery.data?.productInstances ?? [];

  const selectedProduct = useMemo(
    () => productInstances.find((instance) => instance._id === selectedInstanceId) || productInstances[0] || null,
    [productInstances, selectedInstanceId]
  );

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between" data-testid="project-header">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">Project</p>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-900">{projectQuery.data?.project.name ?? 'Loading project...'}</h1>
        </div>
        {projectQuery.data?.isAdmin ? (
          <Link href={`/project/${slug}/admin`} className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800" data-testid="admin-dashboard-link">
            Admin dashboard
          </Link>
        ) : null}
      </div>

      {projectQuery.isError ? (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700">
          <p className="font-semibold">Unable to load project data.</p>
          <p className="mt-2 text-sm text-red-700">
            {projectQuery.error instanceof Error ? projectQuery.error.message : 'Please sign in and try again.'}
          </p>
          <p className="mt-3 text-sm text-red-700">
            If your session has expired or no user is selected, return to the home page and choose a seeded demo user.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
          <aside className="space-y-6 rounded-3xl border border-zinc-200 bg-zinc-50 p-6" data-testid="project-sidebar">
            <div className="rounded-3xl bg-white p-5 shadow-sm" data-testid="assistant-type-section">
              <p className="text-sm font-semibold text-zinc-900">Assistant type</p>
              <div className="mt-4 space-y-3">
                {productInstances.length === 0 ? (
                  <p className="text-sm text-zinc-600">No product instances available.</p>
                ) : (
                  productInstances.map((instance) => (
                    <button
                      key={instance._id}
                      onClick={() => setSelectedInstanceId(instance._id)}
                      className={`w-full rounded-2xl border px-4 py-3 text-left transition ${selectedProduct?._id === instance._id ? 'border-zinc-900 bg-zinc-100' : 'border-zinc-200 bg-white hover:border-zinc-900'}`}
                    >
                      <p className="font-semibold text-zinc-900">{instance.name}</p>
                      <p className="mt-1 text-sm text-zinc-600">{instance.type} assistant</p>
                      <div className="mt-3 flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                        <span>{instance.integrations.shopify ? 'Shopify' : 'No Shopify'}</span>
                        <span>{instance.integrations.crm ? 'CRM' : 'No CRM'}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-zinc-900">New conversation</p>
                  <p className="mt-1 text-sm text-zinc-600">Start a chat with your selected assistant.</p>
                </div>
                <button
                  disabled={!selectedProduct || createConversation.isPending}
                  onClick={() => selectedProduct && createConversation.mutate(selectedProduct._id)}
                  className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
                >
                  Start
                </button>
              </div>
              {createConversation.isError ? <p className="mt-3 text-sm text-red-600">Unable to start a conversation.</p> : null}
            </div>
          </aside>

          <section className="space-y-6" data-testid="main-content">
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm" data-testid="conversations-section">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-zinc-900">Conversations</h2>
                  <p className="mt-1 text-sm text-zinc-600">Your chat history for this project.</p>
                </div>
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm text-zinc-700">{conversationsQuery.data?.conversations.length ?? 0}</span>
              </div>

              {conversationsQuery.isLoading ? (
                <p className="mt-6 text-sm text-zinc-600">Loading conversations…</p>
              ) : conversationsQuery.isError ? (
                <p className="mt-6 text-sm text-red-600">Could not load conversations.</p>
              ) : conversationsQuery.data?.conversations.length ? (
                <div className="mt-6 space-y-3">
                  {conversationsQuery.data.conversations.map((conversation) => (
                    <Link
                      key={conversation._id}
                      href={`/project/${slug}/conversations/${conversation._id}`}
                      className="block rounded-3xl border border-zinc-200 bg-zinc-50 p-4 transition hover:border-zinc-900 hover:bg-zinc-100"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-semibold text-zinc-900">{conversation.title}</p>
                        <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Open</p>
                      </div>
                      <p className="mt-2 text-sm text-zinc-600">Updated {new Date(conversation.updatedAt).toLocaleString()}</p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="mt-6 text-sm text-zinc-600">No conversations yet. Start one to keep track of your chat history.</p>
              )}
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-semibold text-zinc-900">How it works</h3>
              <p className="mt-3 text-sm leading-7 text-zinc-600">
                Conversations are scoped to your project and selected assistant instance. The chat service will consider enabled integrations and return simulated CRM or Shopify responses when available.
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
