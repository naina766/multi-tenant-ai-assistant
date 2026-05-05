import { NextResponse } from 'next/server';
import { DashboardService } from '@/lib/services/DashboardService';
import { getCurrentUser } from '@/lib/auth';
import { canAccessAdmin, canAccessProject } from '@/lib/access';
import { ProjectService } from '@/lib/services/ProjectService';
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
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const project = await ProjectService.getProjectBySlug(slug);
  if (!project || !canAccessProject(user, project._id.toString())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (!canAccessAdmin(user)) {
    return NextResponse.json({ error: 'Forbidden. Admin access required.' }, { status: 403 });
  }

  try {
    const layout = await DashboardService.getConfig(project._id.toString());
    return NextResponse.json({ layout });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
