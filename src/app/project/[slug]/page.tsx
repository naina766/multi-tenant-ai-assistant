import ProjectShell from '@/components/ProjectShell';

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  if (!slug) {
    return <div className="p-8 text-red-700">Invalid project route.</div>;
  }

  return <ProjectShell slug={slug} />;
}
