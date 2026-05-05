import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProject extends Document {
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
  integrations?: {
    shopify: boolean;
    crm: boolean;
  };
}

const ProjectSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    integrations: {
      shopify: { type: Boolean, default: true },
      crm: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export const Project: Model<IProject> = mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);
