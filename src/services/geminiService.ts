import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function analyzeProduct(base64Image: string) {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          {
            text: "Analyze this product image. Identify the product name, key features, colors, and brand style. Provide a brief description.",
          },
        ],
      },
    });
    return response.text;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    if (error.status === 403) {
      throw new Error("Permission Denied: Please check your API Key permissions in AI Studio settings.");
    }
    throw new Error("Failed to analyze product. Please try again.");
  }
}

export async function generateVariation(base64Image: string, style: string, productDescription: string, aspectRatio: string = "1:1") {
  try {
    const prompt = `Generate a ${style} variation of this product. Keep the product consistent. Product description: ${productDescription}`;
    
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any,
        },
      },
    });
    
    for (const part of response.candidates![0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    if (error.status === 403) {
      throw new Error("Permission Denied: Please check your API Key permissions in AI Studio settings.");
    }
    throw new Error(`Failed to generate ${style} variation.`);
  }
}
