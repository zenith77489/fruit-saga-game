
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getFruitEncouragement = async (score: number, fruitType: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The player just scored big with a combo of ${fruitType}! Their current score is ${score}. Give a short, energetic, fruit-themed encouragement (max 15 words). Example: "Stay juicy! Those strawberries are sweetening your score!"`,
      config: {
        temperature: 0.9,
      }
    });
    return response.text || "You're a fruit fusion master!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Amazing combo!";
  }
};

export const getFruitFact = async (): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Tell me one interesting, short fruit fact that would be fun to read while playing a puzzle game. Keep it under 20 words.",
      config: {
        temperature: 0.7,
      }
    });
    return response.text || "Strawberries are the only fruit with seeds on the outside!";
  } catch (error) {
    return "Fruits are delicious and nutritious!";
  }
};
