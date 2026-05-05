import dbConnect from '../db/mongoose';
import { ProductInstance, IProductInstance } from '../db/models/ProductInstance';

export class ProductInstanceService {
  static async getInstancesByProject(projectId: string): Promise<IProductInstance[]> {
    await dbConnect();
    return ProductInstance.find({ projectId });
  }

  static async getById(productInstanceId: string) {
    await dbConnect();
    return ProductInstance.findById(productInstanceId);
  }
}