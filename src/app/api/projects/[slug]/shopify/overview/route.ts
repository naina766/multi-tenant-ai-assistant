import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { canAccessProject } from '@/lib/access';
import { ProjectService } from '@/lib/services/ProjectService';
import { ShopifyService } from '@/lib/services/ShopifyService';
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

  try {
    const recentOrders = await ShopifyService.getRecentOrders(project._id.toString());
    const followUpSuggestions = await ShopifyService.getFollowUpSuggestions(project._id.toString());
    return NextResponse.json({ recentOrders, followUpSuggestions });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
