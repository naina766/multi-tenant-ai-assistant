import dbConnect from '../db/mongoose';
import { Order } from '../db/models/Order';
import { Customer, ICustomer } from '../db/models/Customer';

export class ShopifyService {
  static async getRecentOrders(projectId: string) {
    await dbConnect();

    const orders = await Order.find({ projectId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('customerId');

    return orders.map((order) => {
      const customer = order.customerId as unknown as ICustomer | null;
      return {
        orderNumber: order.orderNumber,
        status: order.status,
        total: order.total,
        currency: order.currency,
        createdAt: order.createdAt.toISOString(),
        customer: {
          name: customer?.name ?? 'Unknown customer',
          email: customer?.email ?? '',
        },
      };
    });
  }

  static async getFollowUpSuggestions(projectId: string) {
    await dbConnect();

    const customers = await Customer.find({ projectId, needsFollowUp: true })
      .sort({ lastContactedAt: 1 })
      .limit(5)
      .lean();

    return customers.map((customer) => ({
      id: customer._id.toString(),
      name: customer.name,
      email: customer.email,
      phone: customer.phone || 'No phone on file',
      reason: customer.followUpReason || 'High-priority Shopify order needs attention',
      lastContactedAt: customer.lastContactedAt ? customer.lastContactedAt.toISOString() : null,
    }));
  }
}
