import { z } from 'zod';

const eventStatusEnum = z.enum(['BUSY', 'SWAPPABLE', 'SWAP_PENDING']);

export const createEventSchema = z
  .object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    startTime: z.coerce.date(),
    endTime: z.coerce.date(),
  })
  .refine(
    (data) => data.endTime > data.startTime,
    'End time must be after start time',
  );

export const updateEventSchema = z
  .object({
    title: z
      .string()
      .min(3, 'Title must be at least 3 characters')
      .optional(),
    startTime: z.coerce.date().optional(),
    endTime: z.coerce.date().optional(),
    status: eventStatusEnum.optional(),
  })
  .refine(
    (data) => {
      if (data.startTime && data.endTime) {
        return data.endTime > data.startTime;
      }
      return true;
    },
    'End time must be after start time',
  );

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;