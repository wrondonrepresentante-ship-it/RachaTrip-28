import { GoogleGenAI, Type } from "@google/genai";

// Ensure API Key is available safely without crashing if process is undefined
const apiKey = (typeof process !== 'undefined' && process.env && process.env.API_KEY) ? process.env.API_KEY : '';
const ai = new GoogleGenAI({ apiKey });

export interface ReceiptData {
  total: number;
  currency: string;
  date: string;
  items: string[];
  category: string;
}

export interface TransferData {
  total: number;
  date?: string;
}

export interface ValidationResult {
  isValid: boolean;
  amount: number;
  payerName?: string;
  date?: string;
}

export const scanReceipt = async (base64Image: string): Promise<ReceiptData | null> => {
  if (!apiKey) {
    console.warn("Gemini API Key missing");
    return null;
  }

  try {
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
    // Use gemini-3-flash-preview for basic text and extraction tasks
    const model = 'gemini-3-flash-preview';
    
    const prompt = `Analise a imagem deste recibo de despesa. Extraia o valor total, o código da moeda (ex: BRL, USD, EUR), a data (AAAA-MM-DD), uma lista simplificada de itens e uma categoria estimada (food, transport, accommodation, entertainment, groceries, other).
    
    Se o símbolo da moeda for genérico (como '$') ou inexistente, infira a moeda com base no idioma ou endereço do recibo. Para português/Brasil, use BRL.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            total: { type: Type.NUMBER },
            currency: { type: Type.STRING },
            date: { type: Type.STRING },
            items: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            category: { type: Type.STRING }
          },
          required: ["total", "currency", "category"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as ReceiptData;
    }
    return null;

  } catch (error) {
    console.error("Error scanning receipt with Gemini:", error);
    throw error;
  }
};

export const scanTransferReceipt = async (base64Image: string): Promise<TransferData | null> => {
  if (!apiKey) {
    console.warn("Gemini API Key missing");
    return null;
  }

  try {
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
    const model = 'gemini-3-flash-preview';

    const prompt = `Analise a imagem deste comprovante de transferência bancária ou PIX. 
    Extraia o valor total da transação e a data (formato AAAA-MM-DD).
    Ignore saldos de conta, foque apenas no valor transferido.`;

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: cleanBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            total: { type: Type.NUMBER },
            date: { type: Type.STRING }
          },
          required: ["total"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as TransferData;
    }
    return null;
  } catch (error) {
    console.error("Error scanning transfer receipt:", error);
    throw error;
  }
};

export const validatePaymentReceipt = async (base64Image: string): Promise<ValidationResult | null> => {
    if (!apiKey) {
        console.warn("Gemini API Key missing");
        return null;
    }

    try {
        const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
        const model = 'gemini-3-flash-preview';

        const prompt = `Atue como um auditor bancário. Analise esta imagem.
        Verifique se é um comprovante de transferência ou PIX válido e legível.
        Extraia o valor exato transferido (ignore saldos).
        
        Responda em JSON estrito.`;

        const response = await ai.models.generateContent({
            model: model,
            contents: {
                parts: [
                    { inlineData: { mimeType: 'image/jpeg', data: cleanBase64 } },
                    { text: prompt }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        isValid: { type: Type.BOOLEAN, description: "True se for um comprovante bancário válido" },
                        amount: { type: Type.NUMBER, description: "O valor da transação" },
                        payerName: { type: Type.STRING, description: "Nome de quem pagou/enviou" },
                        date: { type: Type.STRING, description: "Data da transação YYYY-MM-DD" }
                    },
                    required: ["isValid", "amount"]
                }
            }
        });

        if (response.text) {
            return JSON.parse(response.text) as ValidationResult;
        }
        return null;
    } catch (error) {
        console.error("Error validating receipt:", error);
        throw error;
    }
};

export const parseVoiceCommand = async (
  transcript: string, 
  memberNames: string[], 
  categories: {id: string, name: string}[]
): Promise<{ amount?: number, description?: string, category?: string, paidBy?: string } | null> => {
    if (!apiKey) {
        console.warn("Gemini API Key missing");
        return null;
    }

    try {
        const prompt = `
            Comando de voz: "${transcript}"
            
            Contexto: App de divisão de despesas.
            Usuários: ${JSON.stringify(memberNames)}
            Categorias IDs: ${categories.map(c => c.id).join(', ')}

            Tarefa: Extrair dados da despesa.
            1. Valor (number)
            2. Descrição (string)
            3. Categoria (string, use ID mais próximo ou 'other')
            4. paidBy (string, nome do usuário que pagou se mencionado)

            Responda estritamente em JSON.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: { parts: [{ text: prompt }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        amount: { type: Type.NUMBER },
                        description: { type: Type.STRING },
                        category: { type: Type.STRING },
                        paidBy: { type: Type.STRING }
                    }
                }
            }
        });

        if (response.text) {
            return JSON.parse(response.text);
        }
        return null;
    } catch (error) {
        console.error("Error parsing voice command:", error);
        return null;
    }
};