"use client";

import { useMemo } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { fetcher } from '@/lib/fetcher';

type DemoUser = {
  _id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'MEMBER';
  projectSlug: string;
  projectName: string;
};

type CurrentUserResponse = {
  user: DemoUser | null;
};

export default function AuthSwitcher() {
  const router = useRouter();

  const currentUserQuery = useQuery<CurrentUserResponse>({
    queryKey: ['current-user'],
    queryFn: () => fetcher('/api/auth/current'),
  });

  const usersQuery = useQuery<{ users: DemoUser[] }>({
    queryKey: ['auth-users'],
    queryFn: () => fetcher('/api/auth/users'),
  });

  const switchUser = useMutation({
    mutationFn: async (userId: string) => {
      return fetcher('/api/auth/switch', {
        method: 'POST',
        body: JSON.stringify({ userId }),
      });
    },
    onSuccess: () => {
      router.refresh();
    },
  });

  const currentUser = currentUserQuery.data?.user;

  const currentProjectSlug = useMemo(() => currentUser?.projectSlug, [currentUser]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-zinc-900">Debales AI</h1>
        <p className="mt-3 text-base leading-7 text-zinc-600">
          A multi-tenant assistant demo. Use the seeded demo users to explore a project chat shell and the admin dashboard.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-zinc-900">Current session</h2>
          {currentUserQuery.isLoading ? (
            <p className="mt-4 text-zinc-500">Loading current user...</p>
          ) : currentUserQuery.isError ? (
            <div className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p className="font-semibold">Unable to load current session.</p>
              <p className="mt-2">Please refresh the page and select a demo user below.</p>
            </div>
          ) : currentUser ? (
            <div className="mt-6 space-y-3 text-sm text-zinc-700">
              <p>
                Signed in as <span className="font-medium text-zinc-900">{currentUser.name}</span> ({currentUser.role})
              </p>
              <p>Project: {currentUser.projectName}</p>
              <div className="flex flex-wrap gap-3 pt-4">
                <a
                  className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
                  href={`/project/${currentProjectSlug}`}
                >
                  Open project
                </a>
                <button
                  className="inline-flex items-center justify-center rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
                  onClick={() => router.refresh()}
                >
                  Refresh session
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-3 text-sm text-zinc-700">
              <p>No user selected.</p>
              <p className="text-sm text-zinc-600">Choose one of the seeded demo users below to sign in and access the project.</p>
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-zinc-900">Demo users</h2>
          {usersQuery.isLoading ? (
            <p className="mt-4 text-zinc-500">Loading demo users...</p>
          ) : usersQuery.error ? (
            <p className="mt-4 text-red-600">Unable to load users.</p>
          ) : (
            <div className="mt-6 space-y-4">
              {usersQuery.data?.users.map((user) => (
                <div key={user._id} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">{user.name}</p>
                      <p className="text-sm text-zinc-600">{user.email} • {user.role}</p>
                      <p className="text-sm text-zinc-600">Project: {user.projectName}</p>
                    </div>
                    <button
                      disabled={switchUser.isPending}
                      onClick={() => switchUser.mutate(user._id)}
                      className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
                    >
                      {currentUser?._id === user._id ? 'Current' : 'Switch'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h2 className="text-lg font-semibold text-zinc-900">Next steps</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-zinc-700">
          <li>Choose a user and open their project.</li>
          <li>Try the chat shell and create a conversation.</li>
          <li>If you are signed in as an admin, open the dashboard page.</li>
        </ul>
      </div>
    </div>
  );
}
