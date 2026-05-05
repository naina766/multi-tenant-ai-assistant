import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOrder extends Document {
  projectId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  orderNumber: string;
  status: 'processing' | 'fulfilled' | 'shipped' | 'pending' | 'cancelled' | 'returned';
  total: number;
  currency: string;
  lineItems: Array<{
    title: string;
    quantity: number;
    price: number;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema: Schema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    orderNumber: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ['processing', 'fulfilled', 'shipped', 'pending', 'cancelled', 'returned'],
      required: true,
      default: 'pending',
    },
    total: { type: Number, required: true },
    currency: { type: String, required: true, default: 'USD' },
    lineItems: [
      {
        title: { type: String, required: true },
        quantity: { type: Number, required: true, default: 1 },
        price: { type: Number, required: true },
      },
    ],
  },
  { timestamps: true }
);

export const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);
