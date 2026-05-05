import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { ProjectService } from '@/lib/services/ProjectService';
import { ProductInstanceService } from '@/lib/services/ProductInstanceService';
import { canAccessProject } from '@/lib/access';
import { z } from 'zod';

const paramsSchema = z.object({
  slug: z.string().min(1),
});

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const resolvedParams = await params;
  const { slug } = paramsSchema.parse(resolvedParams);
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const project = await ProjectService.getProjectBySlug(slug);
  if (!project || !canAccessProject(user, project._id.toString())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const productInstances = await ProductInstanceService.getInstancesByProject(project._id.toString());

  return NextResponse.json({
    project: { name: project.name, slug: project.slug },
    productInstances,
    isAdmin: user.role === 'ADMIN',
  });
}
