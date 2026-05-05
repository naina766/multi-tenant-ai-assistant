import { Schema as _Schema, model, connect } from 'mongoose';
import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" }); // 👈 IMPORTANT
const envPaths = [resolve(process.cwd(), '.env.local'), resolve(process.cwd(), '.env')];
for (const path of envPaths) {
  if (existsSync(path)) {
    const env = readFileSync(path, 'utf8');
    env.split(/\r?\n/).forEach((line) => {
      const [key, value] = line.split('=');
      if (key && value && !process.env[key]) {
        process.env[key] = value.trim();
      }
    });
    break;
  }
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is required in .env.local or the environment.');
  process.exit(1);
}

const Schema = _Schema;

const ProjectSchema = new Schema({ name: String, slug: { type: String, unique: true } }, { timestamps: true });
const UserSchema = new Schema({ name: String, email: { type: String, unique: true }, role: String, projectId: Schema.Types.ObjectId }, { timestamps: true });
const ProductInstanceSchema = new Schema({ projectId: Schema.Types.ObjectId, name: String, type: String, integrations: { shopify: Boolean, crm: Boolean } }, { timestamps: true });
const DashboardConfigSchema = new Schema({ projectId: { type: Schema.Types.ObjectId, unique: true }, layout: Schema.Types.Mixed }, { timestamps: true });
const CustomerSchema = new Schema({ projectId: Schema.Types.ObjectId, name: String, email: String, phone: String, lastContactedAt: Date, needsFollowUp: Boolean, followUpReason: String }, { timestamps: true });
const OrderSchema = new Schema({ projectId: Schema.Types.ObjectId, customerId: Schema.Types.ObjectId, orderNumber: { type: String, unique: true }, status: String, total: Number, currency: String, lineItems: [{ title: String, quantity: Number, price: Number }] }, { timestamps: true });
const ConversationSchema = new Schema({ productInstanceId: Schema.Types.ObjectId, projectId: Schema.Types.ObjectId, userId: Schema.Types.ObjectId, title: String, messages: [{ role: String, content: String, timestamp: Date }] }, { timestamps: true });

const Project = model('Project', ProjectSchema);
const User = model('User', UserSchema);
const ProductInstance = model('ProductInstance', ProductInstanceSchema);
const DashboardConfig = model('DashboardConfig', DashboardConfigSchema);
const Customer = model('Customer', CustomerSchema);
const Order = model('Order', OrderSchema);
const Conversation = model('Conversation', ConversationSchema);

async function seed() {
  await connect(uri, { bufferCommands: false });
  console.log('Connected to MongoDB');

  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    ProductInstance.deleteMany({}),
    DashboardConfig.deleteMany({}),
    Conversation.deleteMany({}),
    Customer.deleteMany({}),
    Order.deleteMany({}),
  ]);

  const project = await Project.create({ name: 'Acme Sales', slug: 'acme-sales' });

  const productInstances = await ProductInstance.create([
    {
      projectId: project._id,
      name: 'Sales Assistant',
      type: 'Sales',
      integrations: { shopify: true, crm: true },
    },
    {
      projectId: project._id,
      name: 'Support Assistant',
      type: 'Support',
      integrations: { shopify: false, crm: true },
    },
  ]);

  const adminUser = await User.create({
    name: 'Alex Admin',
    email: 'admin@acme.com',
    role: 'ADMIN',
    projectId: project._id,
  });

  await User.create({
    name: 'Mia Member',
    email: 'member@acme.com',
    role: 'MEMBER',
    projectId: project._id,
  });

  const customers = await Customer.create([
    {
      projectId: project._id,
      name: 'Hannah Harper',
      email: 'hannah@acme.com',
      phone: '+1 415-555-0112',
      lastContactedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      needsFollowUp: true,
      followUpReason: 'Order #1293 is still pending shipment',
    },
    {
      projectId: project._id,
      name: 'Leo Lawson',
      email: 'leo@acme.com',
      phone: '+1 212-555-0174',
      lastContactedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      needsFollowUp: false,
    },
    {
      projectId: project._id,
      name: 'Priya Patel',
      email: 'priya@acme.com',
      phone: '+1 650-555-0198',
      lastContactedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      needsFollowUp: true,
      followUpReason: 'Customer requested a shipping update on a high-value order',
    },
    {
      projectId: project._id,
      name: 'Nora Nguyen',
      email: 'nora@acme.com',
      phone: '+1 303-555-0145',
      lastContactedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      needsFollowUp: false,
    },
  ]);

  await Order.create([
    {
      projectId: project._id,
      customerId: customers[0]._id,
      orderNumber: '1293',
      status: 'processing',
      total: 184.9,
      currency: 'USD',
      lineItems: [
        { title: 'Acme CRM license', quantity: 1, price: 129.9 },
        { title: 'Onboarding service', quantity: 1, price: 55.0 },
      ],
    },
    {
      projectId: project._id,
      customerId: customers[1]._id,
      orderNumber: '1294',
      status: 'fulfilled',
      total: 59.0,
      currency: 'USD',
      lineItems: [{ title: 'Helpdesk plan', quantity: 1, price: 59.0 }],
    },
    {
      projectId: project._id,
      customerId: customers[2]._id,
      orderNumber: '1295',
      status: 'shipped',
      total: 299.0,
      currency: 'USD',
      lineItems: [{ title: 'Shopify growth bundle', quantity: 1, price: 299.0 }],
    },
    {
      projectId: project._id,
      customerId: customers[3]._id,
      orderNumber: '1296',
      status: 'returned',
      total: 45.0,
      currency: 'USD',
      lineItems: [{ title: 'Support add-on', quantity: 1, price: 45.0 }],
    },
  ]);

  await DashboardConfig.create({
    projectId: project._id,
    layout: [
      { type: 'heading', title: 'Acme Sales Dashboard', subtitle: 'MongoDB-driven admin configuration' },
      { type: 'stat', label: 'Active conversations', value: '8', description: 'Conversations scoped to this tenant.' },
      { type: 'stat', label: 'Enabled integrations', value: 'Shopify, CRM' },
      {
        type: 'list',
        title: 'AI product instances',
        items: [
          { title: 'Sales Assistant', subtitle: 'Shopify + CRM enabled' },
          { title: 'Support Assistant', subtitle: 'CRM enabled' },
        ],
      },
      {
        type: 'text',
        title: 'How this page works',
        content: 'Edit the DashboardConfig document in MongoDB and refresh this page to see the admin dashboard layout change without a code update.',
      },
    ],
  });

  await Conversation.create({
    projectId: project._id,
    productInstanceId: productInstances[0]._id,
    userId: adminUser._id,
    title: 'Order status example',
    messages: [
      { role: 'user', content: 'Can you check the status of order 1234?', timestamp: new Date() },
      { role: 'assistant', content: 'Your order 1234 is currently in transit and expected to arrive in 2 business days.', timestamp: new Date() },
    ],
  });

  console.log('Seed complete');
  console.log('Admin user email: admin@acme.com');
  console.log('Member user email: member@acme.com');
  console.log('Project slug:', project.slug);
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
