import AdminDashboardClient from '@/components/AdminDashboardClient';

export default async function ProjectAdminPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  if (!slug) {
    return <div className="p-8 text-red-700">Invalid project route.</div>;
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <p className="text-sm uppercase tracking-[0.24em] text-zinc-500">Admin dashboard</p>
        <h1 className="mt-3 text-3xl font-semibold text-zinc-900">{slug} project configuration</h1>
        <p className="mt-3 text-sm leading-7 text-zinc-600">
          This page renders sections and cards based on the MongoDB dashboard config document for your project.
        </p>
      </div>
      <AdminDashboardClient slug={slug} />
    </div>
  );
}
