import dbConnect from '../db/mongoose';
import { DashboardConfig } from '../db/models/DashboardConfig';

export class DashboardService {
  static async getConfig(projectId: string) {
    await dbConnect();
    const config = await DashboardConfig.findOne({ projectId });
    return config?.layout || [];
  }
}
