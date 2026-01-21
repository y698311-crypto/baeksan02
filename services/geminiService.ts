
import { GoogleGenAI, Type } from "@google/genai";
import { Category, Sentiment } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const analyzeFeedback = async (text: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `다음 근로자의 안전/보건 관련 의견을 분석해주세요: "${text}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          sentiment: {
            type: Type.STRING,
            description: "Positive, Neutral, Negative 중 하나",
          },
          category: {
            type: Type.STRING,
            description: "안전, 보건, 작업환경, 기타 중 하나",
          },
          summary: {
            type: Type.STRING,
            description: "의견의 핵심 요약 (1문장)",
          },
          suggestion: {
            type: Type.STRING,
            description: "현장 안전 및 보건 개선을 위한 구체적인 조치 제안 (1문장)",
          }
        },
        required: ["sentiment", "category", "summary", "suggestion"],
      },
      systemInstruction: "당신은 산업안전보건 전문가입니다. 근로자의 의견을 바탕으로 위험 요소를 파악하고 실질적인 안전 대책을 제시해야 합니다. 백산이엔지의 현장 안전을 최우선으로 생각하세요.",
    },
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Analysis failed", e);
    return null;
  }
};

export const getAIResponse = async (history: {role: string, content: string}[], message: string) => {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: "당신은 '백산이엔지 안전보건 상담원'입니다. 근로자들이 현장에서 느끼는 위험이나 건강상의 우려를 경청하고 공감해주세요. 전문적인 안전 지식을 바탕으로 조언하되 항상 친절하고 따뜻하게 응대하세요.",
    }
  });

  const response = await chat.sendMessage({ message });
  return response.text;
};
