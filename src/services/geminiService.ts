import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  return new GoogleGenAI({ apiKey });
};

export const chatWithGemini = async (message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: "gemini-3.1-pro-preview",
    config: {
      systemInstruction: "You are Annapurna, a helpful assistant for Annapurna Sweets. You help customers with their orders, explain different types of Indian sweets, ingredients, and traditions. You are polite, warm, and knowledgeable about Indian culinary heritage.",
    },
    history: history
  });

  const response = await chat.sendMessage({ message });
  return response.text;
};

export const searchSweetsInfo = async (query: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: query,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  return {
    text: response.text,
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};

export const getSweetInsight = async (sweetName: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Provide a short, fascinating historical or culinary insight about the Indian sweet "${sweetName}". Keep it under 100 words.`,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  return response.text;
};

export const generateProductDescription = async (name: string, category: string, ingredients: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Write a premium, mouth-watering product description for an Indian sweet named "${name}" in the category "${category}". Ingredients include: ${ingredients}. Focus on tradition, taste, and luxury. Keep it around 150 words.`,
  });

  return response.text;
};
