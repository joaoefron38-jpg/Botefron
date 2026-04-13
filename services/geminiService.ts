
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { UserProfile, ChatMessage } from "../types";

export class GeminiService {
  private static instance: GeminiService;

  private constructor() {}

  public static getInstance(): GeminiService {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService();
    }
    return GeminiService.instance;
  }

  // Método auxiliar para obter uma NOVA instância do cliente a cada chamada
  private getClient() {
    const key = process.env.API_KEY;
    if (!key) {
      // Falha silenciosa ou aviso, mas não deve quebrar o app na inicialização, 
      // apenas na execução se ainda estiver faltando.
      console.warn("API Key is missing via process.env.API_KEY. Please connect via AI Studio or set the environment variable.");
    }
    return new GoogleGenAI({ apiKey: key || '' });
  }

  // Novo método para resposta em tempo real com CONTEXTO (Histórico)
  async *generateTextStream(prompt: string, history: ChatMessage[], profile: UserProfile, thinkingBudget: number = 1024) {
    if (!process.env.API_KEY) {
       yield "[Sistema]: ⚠️ Chave de API não detectada. Por favor, conecte uma chave no botão superior direito ou configure seu ambiente (.env).";
       return;
    }

    const ai = this.getClient();
    
    // Construção do contexto do sistema
    const userContext = profile.name 
      ? `Usuário: ${profile.name}, Cargo: ${profile.role}, Empresa: ${profile.company || 'N/A'}. Bio: ${profile.bio || 'N/A'}.`
      : "Usuário ainda não configurou o perfil completo.";

    const systemInstruction = `Seu nome é efRon.IÅ. Você é uma IA de elite, conectada e rápida.
    CONTEXTO DO USUÁRIO: ${userContext}
    DIRETRIZES:
    1. Responda de forma rápida, inteligente e direta.
    2. Mantenha o tom profissional mas acessível.
    3. Você tem memória de toda a conversa atual.
    4. Se o usuário pedir código, forneça-o formatado.`;

    const recentHistory = history.slice(-15).map(msg => ({
      role: msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const contents = [
      ...recentHistory,
      { role: 'user', parts: [{ text: prompt }] }
    ];

    try {
      const result = await ai.models.generateContentStream({
        model: 'gemini-3-flash-preview', 
        contents: contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingBudget } 
        },
      });

      for await (const chunk of result) {
        if (chunk.text) {
          yield chunk.text;
        }
      }
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      yield `[Erro de Conexão]: ${error.message || 'Falha na comunicação com o núcleo Gemini.'}`;
    }
  }

  async generateImage(prompt: string, aspectRatio: "1:1" | "16:9" | "9:16" = "1:1") {
    if (!process.env.API_KEY) throw new Error("Chave de API ausente.");
    
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio,
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Nenhum dado de imagem encontrado na resposta.");
  }

  async generateSpeech(text: string, voiceName: string) {
    if (!process.env.API_KEY) throw new Error("Chave de API ausente.");
    
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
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
    if (!base64Audio) throw new Error("Falha ao gerar áudio");
    return base64Audio;
  }

  async generateVideo(prompt: string, aspectRatio: '16:9' | '9:16' = '16:9', resolution: '720p' | '1080p' = '720p') {
    if (!process.env.API_KEY) throw new Error("Chave de API ausente.");
    
    const ai = this.getClient();
    
    let operation;
    try {
      operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt,
        config: {
          numberOfVideos: 1,
          resolution,
          aspectRatio
        }
      });
    } catch (err: any) {
      console.error("Erro ao iniciar geração de vídeo:", err);
      throw new Error(err.message || "Erro desconhecido ao iniciar o modelo Veo.");
    }
    
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      try {
        operation = await ai.operations.getVideosOperation({ operation });
      } catch (err: any) {
        throw new Error("A conexão com o servidor de processamento foi perdida.");
      }
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("O processamento terminou, mas o vídeo não foi gerado corretamente.");
    
    const separator = downloadLink.includes('?') ? '&' : '?';
    const fetchUrl = `${downloadLink}${separator}key=${process.env.API_KEY}`;
    
    try {
      const videoResponse = await fetch(fetchUrl);
      if (!videoResponse.ok) throw new Error(`Erro ao baixar arquivo de vídeo: ${videoResponse.statusText}`);
      const blob = await videoResponse.blob();
      return URL.createObjectURL(blob);
    } catch (err: any) {
      throw new Error("Falha ao recuperar o arquivo final do servidor.");
    }
  }

  getLiveConnection(callbacks: any) {
    if (!process.env.API_KEY) throw new Error("Chave de API ausente.");
    
    const ai = this.getClient();
    return ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks,
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
        },
        systemInstruction: 'Seu nome é efRon.IÅ. Você é um assistente criativo inteligente. Seja conciso, perspicaz e útil. Você está conversando com o usuário em tempo real.',
      },
    });
  }
}

export const gemini = GeminiService.getInstance();
