import { GoogleGenAI } from "@google/genai";
import { ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const analyzeLegalQuery = async (query: string, history: ChatMessage[]) => {
  const model = "gemini-3.1-pro-preview";
  
  const contents = [
    ...history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.content }]
    })),
    {
      role: 'user' as const,
      parts: [{ text: query }]
    }
  ];

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: `You are Wakili AI, a specialized legal assistant for the Kenyan legal system. 
      Your goal is to help lawyers, policy makers, and citizens research cases, interpret the Constitution of Kenya, and analyze policies.
      
      Guidelines:
      1. Always refer to the Constitution of Kenya (2010), relevant Acts of Parliament, and landmark judicial rulings.
      2. Provide clear citations for any case law or legislation mentioned.
      3. For policy analysis, clearly state positive and negative impacts for different stakeholders.
      4. If a query is about a specific case, summarize the facts, issues, and the ratio decidendi (reason for the decision).
      5. Maintain a professional, authoritative, yet accessible tone.
      6. Use Google Search grounding to find the most recent rulings and legislative updates.`,
      tools: [{ googleSearch: {} }]
    }
  });

  return response.text || "I'm sorry, I couldn't process that request.";
};

export const summarizeDocument = async (text: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Summarize the following legal document into key points, legal insights, and citations: \n\n ${text}`,
    config: {
      systemInstruction: "You are a professional legal clerk specializing in document summarization."
    }
  });
  return response.text;
};
