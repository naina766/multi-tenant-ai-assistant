"use client";

import { useQuery } from '@tanstack/react-query';
import { fetcher } from '@/lib/fetcher';

type DashboardItem =
  | { type: 'heading'; title: string; subtitle?: string }
  | { type: 'stat'; label: string; value: string; description?: string }
  | { type: 'list'; title: string; items: Array<{ title: string; subtitle?: string }> }
  | { type: 'text'; title: string; content: string };

type DashboardResponse = {
  layout: DashboardItem[];
};

type ShopifyOrder = {
  orderNumber: string;
  status: string;
  total: number;
  currency: string;
  createdAt: string;
  customer: {
    name: string;
    email: string;
  };
};

type FollowUpSuggestion = {
  id: string;
  name: string;
  email: string;
  phone: string;
  reason: string;
  lastContactedAt: string | null;
};

type ShopifyOverviewResponse = {
  recentOrders: ShopifyOrder[];
  followUpSuggestions: FollowUpSuggestion[];
};

function assertNever(value: never): never {
  throw new Error(`Unhandled dashboard item type: ${JSON.stringify(value)}`);
}

export default function AdminDashboardClient({ slug }: { slug: string }) {
  const dashboardQuery = useQuery<DashboardResponse>({
    queryKey: ['dashboard-config', slug],
    queryFn: () => fetcher(`/api/projects/${slug}/dashboard/config`),
  });

  const shopifyOverviewQuery = useQuery<ShopifyOverviewResponse>({
    queryKey: ['shopify-overview', slug],
    queryFn: () => fetcher(`/api/projects/${slug}/shopify/overview`),
  });

  if (dashboardQuery.isLoading || shopifyOverviewQuery.isLoading) {
    return <p className="text-sm text-zinc-600">Loading dashboard configuration…</p>;
  }

  if (dashboardQuery.isError) {
    const message = dashboardQuery.error instanceof Error ? dashboardQuery.error.message : 'Unable to load the admin dashboard.';
    const isAuthIssue = /unauthorized|forbidden/i.test(message);
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700">
        <p className="font-semibold">Unable to load the admin dashboard.</p>
        <p className="mt-2 text-sm text-red-700">{message}</p>
        <p className="mt-3 text-sm text-red-700">
          {isAuthIssue
            ? 'Return to the home page, sign in as an admin demo user, then refresh this page.'
            : 'Ensure the dashboard config exists for this project and refresh the page.'}
        </p>
      </div>
    );
  }

  const layout = dashboardQuery.data?.layout ?? [];
  const shopifyData = shopifyOverviewQuery.data;

  return (
    <div className="space-y-6" data-testid="admin-dashboard">
      {layout.map((item, index) => {
        switch (item.type) {
          case 'heading':
            return (
              <section key={index} className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
                <h1 className="text-3xl font-semibold text-zinc-900">{item.title}</h1>
                {item.subtitle ? <p className="mt-3 text-zinc-600">{item.subtitle}</p> : null}
              </section>
            );
          case 'stat':
            return (
              <section key={index} className="rounded-3xl border border-zinc-200 bg-zinc-50 p-6 shadow-sm">
                <p className="text-sm uppercase tracking-[0.24em] text-zinc-500">{item.label}</p>
                <p className="mt-3 text-3xl font-semibold text-zinc-900">{item.value}</p>
                {item.description ? <p className="mt-3 text-sm text-zinc-600">{item.description}</p> : null}
              </section>
            );
          case 'list':
            return (
              <section key={index} className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-zinc-900">{item.title}</h2>
                <div className="mt-4 space-y-3">
                  {item.items.map((entry, itemIndex) => (
                    <div key={itemIndex} className="rounded-3xl border border-zinc-100 bg-zinc-50 p-4">
                      <p className="font-semibold text-zinc-900">{entry.title}</p>
                      {entry.subtitle ? <p className="mt-1 text-sm text-zinc-600">{entry.subtitle}</p> : null}
                    </div>
                  ))}
                </div>
              </section>
            );
          case 'text':
            return (
              <section key={index} className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-zinc-900">{item.title}</h2>
                <p className="mt-3 text-sm leading-7 text-zinc-600 whitespace-pre-line">{item.content}</p>
              </section>
            );
          default:
            return assertNever(item);
        }
      })}

      <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-zinc-500">Shopify overview</p>
            <h2 className="mt-2 text-2xl font-semibold text-zinc-900">Recent orders and follow-ups</h2>
          </div>
        </div>

        {shopifyOverviewQuery.isError ? (
          <div className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p className="font-semibold">Unable to load Shopify overview.</p>
            <p className="mt-2">{shopifyOverviewQuery.error instanceof Error ? shopifyOverviewQuery.error.message : 'Try refreshing the page.'}</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Recent Shopify orders</p>
              {shopifyData?.recentOrders.length ? (
                <div className="mt-4 space-y-4">
                  {shopifyData.recentOrders.map((order) => (
                    <div key={order.orderNumber} className="rounded-3xl border border-zinc-100 bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-zinc-900">Order #{order.orderNumber}</p>
                          <p className="text-sm text-zinc-600">{order.customer.name} · {order.customer.email}</p>
                        </div>
                        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs uppercase tracking-[0.2em] text-zinc-500">{order.status}</span>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-zinc-600">
                        <p>{order.currency}{order.total.toFixed(2)}</p>
                        <p>Placed {new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-zinc-600">No recent Shopify orders found.</p>
              )}
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-zinc-500">Follow-up suggestions</p>
              {shopifyData?.followUpSuggestions.length ? (
                <div className="mt-4 space-y-4">
                  {shopifyData.followUpSuggestions.map((suggestion) => (
                    <div key={suggestion.id} className="rounded-3xl border border-zinc-100 bg-white p-4">
                      <p className="font-semibold text-zinc-900">{suggestion.name}</p>
                      <p className="mt-1 text-sm text-zinc-600">{suggestion.email} · {suggestion.phone}</p>
                      <p className="mt-3 text-sm text-zinc-600">{suggestion.reason}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.2em] text-zinc-500">
                        Last contacted: {suggestion.lastContactedAt ? new Date(suggestion.lastContactedAt).toLocaleDateString() : 'Never'}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-zinc-600">No follow-up suggestions at this time.</p>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
