import { z } from 'zod';

export const createSwapRequestSchema = z.object({
  mySlotId: z.string().min(1, 'My slot ID is required'),
  theirSlotId: z.string().min(1, 'Their slot ID is required'),
});

export const swapResponseSchema = z.object({
  accept: z.boolean(),
});

export type CreateSwapRequestInput = z.infer<typeof createSwapRequestSchema>;
export type SwapResponseInput = z.infer<typeof swapResponseSchema>;