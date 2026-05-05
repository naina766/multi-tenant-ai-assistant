import dbConnect from '../db/mongoose';
import { User, IUser } from '../db/models/User';
import { Project } from '../db/models/Project';

export class UserService {
  static async getAllUsers() {
    await dbConnect();
    const users = await User.find();
    const projects = await Project.find({ _id: { $in: users.map((user) => user.projectId) } });
    return users.map((user) => {
      const project = projects.find((project) => project._id.equals(user.projectId));
      return {
        _id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        projectSlug: project?.slug || '',
        projectName: project?.name || 'Unknown',
      };
    });
  }

  static async getCurrentUserWithProject(userId: string) {
    await dbConnect();
    const user = await User.findById(userId);
    if (!user) return null;
    const project = await Project.findById(user.projectId);
    return {
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      projectSlug: project?.slug || '',
      projectName: project?.name || 'Unknown',
    };
  }
}
