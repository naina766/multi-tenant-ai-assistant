import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDashboardConfig extends Document {
  projectId: mongoose.Types.ObjectId;
  layout: any[]; // Flexible array of widget configurations
  createdAt: Date;
  updatedAt: Date;
}

const DashboardConfigSchema: Schema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, unique: true },
    layout: { type: Schema.Types.Mixed, default: [] },
  },
  { timestamps: true }
);

export const DashboardConfig: Model<IDashboardConfig> = mongoose.models.DashboardConfig || mongoose.model<IDashboardConfig>('DashboardConfig', DashboardConfigSchema);
