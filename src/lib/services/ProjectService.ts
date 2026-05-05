import dbConnect from '../db/mongoose';
import { Project, IProject } from '../db/models/Project';

export class ProjectService {
  static async getProjectBySlug(slug: string): Promise<IProject | null> {
    await dbConnect();
    return Project.findOne({ slug });
  }

  static async getProjectById(id: string): Promise<IProject | null> {
    await dbConnect();
    return Project.findById(id);
  }
}
