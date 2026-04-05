import { GoogleGenAI } from "@google/genai";

export async function findNearbyATMs(lat: number, lng: number) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Yakınımdaki Papara ve ortak ATM'leri (Akbank, İş Bankası vb.) bul. Her ATM için isim, adres ve yaklaşık mesafe bilgilerini ver.",
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      }
    });

    // Extract grounding chunks for potential URL links
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    // We'll parse the text response for the list
    return {
      text: response.text,
      links: groundingChunks?.map((chunk: any) => ({
        title: chunk.maps?.title,
        uri: chunk.maps?.uri
      })).filter((link: any) => link.uri) || []
    };
  } catch (error) {
    console.error('Find ATM Error:', error);
    throw error;
  }
}
