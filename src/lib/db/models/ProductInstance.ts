import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProductInstance extends Document {
  projectId: mongoose.Types.ObjectId;
  name: string;
  type: string;
  integrations: {
    shopify: boolean;
    crm: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ProductInstanceSchema: Schema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    name: { type: String, required: true },
    type: { type: String, required: true },
    integrations: {
      shopify: { type: Boolean, default: false },
      crm: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export const ProductInstance: Model<IProductInstance> = mongoose.models.ProductInstance || mongoose.model<IProductInstance>('ProductInstance', ProductInstanceSchema);
