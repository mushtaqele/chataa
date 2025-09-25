
import { GoogleGenAI } from "@google/genai";
import { Message } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const chatModel = 'gemini-2.5-flash';
const titleModel = 'gemini-2.5-flash';

function convertMessagesToGeminiFormat(messages: Message[]) {
  const geminiHistory = messages.map(msg => ({
    role: msg.role === 'model' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));
  // Remove the last message to use as the current prompt
  geminiHistory.pop();
  return geminiHistory;
}

export async function* sendMessageStream(
  history: Message[]
): AsyncGenerator<string, void, unknown> {
  const chat = ai.chats.create({
    model: chatModel,
    config: {
      systemInstruction: 'You are a helpful and friendly AI assistant. Format your responses using markdown where appropriate.',
    },
    history: convertMessagesToGeminiFormat(history),
  });

  const lastMessage = history[history.length - 1];
  const result = await chat.sendMessageStream({ message: lastMessage.content });

  for await (const chunk of result) {
    yield chunk.text;
  }
}

export async function generateTitle(userPrompt: string, modelResponse: string): Promise<string> {
    const prompt = `
    Generate a short, concise title (4-5 words max) for the following conversation.
    Do not use quotes or any other special characters in the title.
    
    User: "${userPrompt}"
    AI: "${modelResponse}"
    
    Title:`;

    try {
        const response = await ai.models.generateContent({
            model: titleModel,
            contents: prompt,
            config: {
                maxOutputTokens: 20,
                // FIX: Add thinkingConfig when using maxOutputTokens with gemini-2.5-flash to reserve tokens for the final output.
                thinkingConfig: { thinkingBudget: 5 },
            }
        });
        
        // Clean up the title
        let title = response.text.trim();
        if (title.startsWith('"') && title.endsWith('"')) {
            title = title.substring(1, title.length - 1);
        }
        return title || "Untitled Chat";
    } catch (error) {
        console.error("Error generating title:", error);
        return "Untitled Chat";
    }
}
