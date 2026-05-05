import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { Project } from '@/lib/db/models/Project';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }

  const project = await Project.findById(user.projectId);

  return NextResponse.json({
    user: {
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      projectSlug: project?.slug || '',
      projectName: project?.name || 'Unknown',
    },
  });
}
