
import { GoogleGenAI, Modality } from "@google/genai";
import { VoiceName, SpeakerConfig } from './types';

const MODEL_NAME = "gemini-2.5-flash-preview-tts";

export async function generateSpeech(text: string, voiceName: VoiceName): Promise<string | undefined> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [{ parts: [{ text: `Generate high-quality speech for: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio;
  } catch (error) {
    console.error("Gemini TTS Error:", error);
    throw error;
  }
}

export async function generateConversation(
  prompt: string, 
  speakers: SpeakerConfig[]
): Promise<string | undefined> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: speakers.map(s => ({
              speaker: s.name,
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: s.voice }
              }
            }))
          }
        }
      }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio;
  } catch (error) {
    console.error("Gemini Multi-Speaker TTS Error:", error);
    throw error;
  }
}
