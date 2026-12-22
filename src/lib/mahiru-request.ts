import { z } from "zod";

const MAX_CHAT_MESSAGES = 30;
const MAX_MESSAGE_CHARS = 6000;
const MAX_TOTAL_CHARS = 18000;

const incomingMessageSchema = z.object({
  id: z.string().max(128).optional(),
  role: z.enum(["user", "assistant"]),
  parts: z.array(z.unknown()).min(1).max(40),
});

const requestSchema = z.object({
  messages: z.array(incomingMessageSchema).min(1).max(MAX_CHAT_MESSAGES),
});

export type SafeMahiruMessage = {
  id: string;
  role: "user" | "assistant";
  parts: Array<{ type: "text"; text: string }>;
};

export function parseMahiruMessages(value: unknown): SafeMahiruMessage[] | null {
  const parsed = requestSchema.safeParse(value);
  if (!parsed.success) return null;

  let totalChars = 0;
  const safeMessages: SafeMahiruMessage[] = [];

  for (const [index, message] of parsed.data.messages.entries()) {
    const textParts: string[] = [];
    for (const part of message.parts) {
      if (typeof part !== "object" || part === null || !("type" in part) || !("text" in part)) continue;
      if (part.type !== "text" || typeof part.text !== "string") continue;
      if (part.text.length > MAX_MESSAGE_CHARS) return null;
      const text = part.text.trim();
      if (text) textParts.push(text);
    }

    const text = textParts.join("\n");
    if (!text) continue;
    totalChars += text.length;
    if (totalChars > MAX_TOTAL_CHARS) return null;

    safeMessages.push({
      id: message.id ?? `mahiru-${index}`,
      role: message.role,
      parts: [{ type: "text", text }],
    });
  }

  if (!safeMessages.some((message) => message.role === "user")) return null;
  return safeMessages;
}

export function latestMahiruVisitorMessage(messages: SafeMahiruMessage[]) {
  for (let index = messages.length - 1; index >= 0; index--) {
    const message = messages[index];
    if (message?.role === "user") return message.parts.map((part) => part.text).join("\n");
  }
  return "";
}

export function hasExplicitMahiruContactRequest(
  visitorMessages: string[],
  details: { name: string; email: string; message: string },
) {
  const transcript = visitorMessages.join("\n").toLowerCase();
  const askedToContact = /\b(contact|hire|email|send|reach|work with|project)\b/.test(transcript);
  return askedToContact && [details.name, details.email, details.message]
    .every((value) => value.trim().length >= 2 && transcript.includes(value.trim().toLowerCase()));
}