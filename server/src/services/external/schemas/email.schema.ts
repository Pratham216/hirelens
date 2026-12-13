import { z } from "zod";

export const emailSendReceiptSchema = z.looseObject({
  messageId: z.string().optional(),
  messageIds: z.array(z.string()).optional(),
});

export type EmailSendReceipt = z.infer<typeof emailSendReceiptSchema>;
