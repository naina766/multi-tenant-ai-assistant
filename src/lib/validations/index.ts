import { z } from 'zod';

export const createConversationSchema = z.object({
  productInstanceId: z.string(),
});

export const sendMessageSchema = z.object({
  content: z.string().min(1),
});

export const switchUserSchema = z.object({
  userId: z.string(),
});
