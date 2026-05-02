import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

    const projects = await prisma.project.count({
      where: {
        OR: [
          { ownerId: payload.id },
          { members: { some: { userId: payload.id } } },
        ]
      }
    });

    const projectIds = await prisma.project.findMany({
      where: {
        OR: [
          { ownerId: payload.id },
          { members: { some: { userId: payload.id } } },
        ]
      },
      select: { id: true }
    });
    
    const pIds = projectIds.map(p => p.id);

    const totalTasks = await prisma.task.count({
      where: { projectId: { in: pIds } },
    });

    const completedTasks = await prisma.task.count({
      where: { projectId: { in: pIds }, status: 'DONE' },
    });

    return NextResponse.json({ projects, totalTasks, completedTasks }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
