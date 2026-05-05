import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICustomer extends Document {
  projectId: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  lastContactedAt?: Date;
  needsFollowUp: boolean;
  followUpReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema: Schema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    lastContactedAt: { type: Date },
    needsFollowUp: { type: Boolean, default: false },
    followUpReason: { type: String },
  },
  { timestamps: true }
);

export const Customer: Model<ICustomer> = mongoose.models.Customer || mongoose.model<ICustomer>('Customer', CustomerSchema);
