import { Conversation, IMessage } from '../db/models/Conversation';
import { ProductInstance, IProductInstance } from '../db/models/ProductInstance';
import dbConnect from '../db/mongoose';
import { ShopifyService } from './ShopifyService';

const groqApiKey = process.env.GROQ_API_KEY || '';

/* ---------------- TIMEOUT ---------------- */
async function fetchWithTimeout(url: string, options: RequestInit, timeout = 12000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    clearTimeout(timer);
    return res;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

/* ---------------- GROQ CALL ---------------- */
async function callGroq(messages: Array<{ role: string; content: string }>): Promise<string | null> {
  if (!groqApiKey) {
    console.log("❌ GROQ_API_KEY missing");
    return null;
  }

  try {
    const res = await fetchWithTimeout(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqApiKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages,
          temperature: 0.7,
        }),
      }
    );

    const data = await res.json();

    console.log("🔥 GROQ RAW:", JSON.stringify(data, null, 2));

    if (!res.ok) {
      console.log("❌ Groq error:", data.error?.message);
      return null;
    }

    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      console.log("⚠️ Empty response from Groq");
      return null;
    }

    return content;
  } catch (err: any) {
    console.log("❌ Groq failed:", err.message);
    return null;
  }
}

/* ---------------- INTEGRATIONS ---------------- */
function formatIntegrationInstructions(instance: IProductInstance) {
  const active = [];
  if (instance.integrations.shopify) active.push('Shopify');
  if (instance.integrations.crm) active.push('CRM');
  return active.length ? active.join(' and ') : 'no integrations';
}

/* ---------------- CONTEXT BUILDER ---------------- */
async function buildContext(instance: IProductInstance, message: string) {
  let context = '';
  const steps: string[] = [];

  const lower = message.toLowerCase();

  if (instance.integrations.shopify && lower.includes('order')) {
    steps.push('Fetching Shopify orders...');

    const orders = await ShopifyService.getRecentOrders(instance.projectId.toString());

    context += `\nShopify Orders:\n`;
    if (orders && orders.length > 0) {
      orders.forEach((o: any, index: number) => {
        context += `${index + 1}. ${o.customer.name} - ${o.currency}${o.total}\n`;
      });
    } else {
      context += `No recent orders found.\n`;
    }
  }

  if (instance.integrations.crm) {
    steps.push('Fetching CRM leads...');
    context += `
CRM Leads:
1. Ava Patel - Qualified (Hot)
2. Rohit Mehta - New (Cold)
3. Sneha Gupta - Contacted (Warm)
`;
  }

  steps.push('Analyzing data...');
  steps.push('Generating response...');

  if (!context.trim()) {
    context = 'No integration data available.';
  }

  return { context, steps };
}

/* ---------------- FALLBACK ---------------- */
function buildMockAssistantResponse(instance: IProductInstance) {
  return `Summary:
This is a simulated response from ${instance.name}.

Insights:
No AI response available. Active integrations: ${formatIntegrationInstructions(instance)}.

Recommendations:
Try again or check integrations.`;
}

/* ---------------- CHAT SERVICE ---------------- */
export class ChatService {
  static async sendMessage(conversationId: string, content: string, userId: string) {
    await dbConnect();

    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId,
    }).populate('productInstanceId');

    if (!conversation) {
      throw new Error('Conversation not found or access denied');
    }

    const productInstance = conversation.productInstanceId as unknown as IProductInstance;

    if (!productInstance) {
      throw new Error('Product instance not found');
    }

    /* -------- SAVE USER MESSAGE -------- */
    const userMessage: IMessage = {
      role: 'user',
      content,
      timestamp: new Date(),
    };

    conversation.messages.push(userMessage);

    /* -------- BUILD CONTEXT -------- */
    const { context, steps } = await buildContext(productInstance, content);

    /* -------- PROMPT (FIXED) -------- */
    const prompt = `
You are an AI Sales Assistant inside a SaaS dashboard.

Your job:
- Analyze CRM and Shopify data
- Give business insights
- Suggest actionable steps

Context:
${context}

User Question:
${content}

Rules:
- Be concise
- Be practical (no theory)
- Sound like a product assistant (not ChatGPT)
- No markdown

Format:

Summary:
<1-2 lines>

Insights:
- ...
- ...
- ...

Recommendations:
- ...
- ...
- ...
`;
    const messages = [
      {
        role: 'user',
        content: prompt,
      },
    ];

    /* -------- CALL AI -------- */
    let aiResponse = await callGroq(messages);

    if (!aiResponse) {
      console.log("⚠️ Using fallback response");
      aiResponse = buildMockAssistantResponse(productInstance);
    }

    console.log("✅ FINAL RESPONSE:", aiResponse);

    /* -------- SAVE AI MESSAGE -------- */
    const aiMessage: IMessage = {
      role: 'assistant',
      content: aiResponse,
      steps,
      timestamp: new Date(),
    };

    conversation.messages.push(aiMessage);

    /* -------- TITLE -------- */
    if (!conversation.title || conversation.title === 'New Conversation') {
      conversation.title = content.substring(0, 30) + '...';
    }

    await conversation.save();

    return aiMessage;
  }

  static async getConversations(projectId: string, userId: string) {
    await dbConnect();
    return Conversation.find({ projectId, userId })
      .sort({ updatedAt: -1 })
      .lean();
  }

  static async getConversation(conversationId: string, userId: string) {
    await dbConnect();

    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId,
    })
      .populate<{ productInstanceId: IProductInstance }>('productInstanceId')
      .lean();

    if (!conversation) return null;

    const typed = conversation as any;
    const { productInstanceId, ...rest } = typed;

    return {
      ...rest,
      productInstance: productInstanceId,
    };
  }

  static async createConversation(
    projectId: string,
    productInstanceId: string,
    userId: string
  ) {
    await dbConnect();

    const productInstance = await ProductInstance.findOne({
      _id: productInstanceId,
      projectId,
    });

    if (!productInstance) {
      throw new Error('Invalid product instance');
    }

    const conv = new Conversation({
      projectId,
      productInstanceId,
      userId,
      title: 'New Conversation',
      messages: [],
    });

    await conv.save();
    return conv;
  }
}