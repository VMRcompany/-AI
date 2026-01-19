
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message, MessageRole, Attachment } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const TEXT_MODEL = 'gemini-3-flash-preview';

export async function* streamChat(messages: Message[], temperature: number = 1) {
  const history = messages.slice(0, -1).map(m => ({
    role: m.role === MessageRole.USER ? 'user' : 'model',
    parts: [
      { text: m.text },
      ...(m.attachments?.map(a => ({
        inlineData: {
          data: a.data.split(',')[1],
          mimeType: a.mimeType
        }
      })) || [])
    ]
  }));

  const lastMessage = messages[messages.length - 1];
  // Если текста нет, но есть вложения (например, аудио), отправляем пустую строку как текст
  const currentParts: any[] = [{ text: lastMessage.text || "" }];

  if (lastMessage.attachments) {
    lastMessage.attachments.forEach(att => {
      currentParts.push({
        inlineData: {
          data: att.data.split(',')[1],
          mimeType: att.mimeType
        }
      });
    });
  }

  const responseStream = await ai.models.generateContentStream({
    model: TEXT_MODEL,
    contents: [
      ...history,
      { role: 'user', parts: currentParts }
    ],
    config: {
      temperature: temperature,
      systemInstruction: "You are a helpful AI assistant in a Telegram-style chat interface. Your name is Гришка (Grishka). When users send audio, listen to it and respond directly to what was said. When writing code, provide helpful comments. You can also 'create' music by writing lyrics, musical notation, or describing compositions. Respond concisely but accurately. You support Russian and English.",
    }
  });

  for await (const chunk of responseStream) {
    const text = (chunk as GenerateContentResponse).text;
    if (text) {
      yield text;
    }
  }
}

export async function generateChatTitle(userText: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: `Generate a very short, punchy title (2-4 words max) in the same language as the input for a chat that starts with this message or content: "${userText.substring(0, 100)}". Return ONLY the title text, no quotes or periods.`,
    });
    return response.text?.trim() || "Новый чат";
  } catch (error) {
    console.error("Title generation failed:", error);
    return "Новый чат";
  }
}
