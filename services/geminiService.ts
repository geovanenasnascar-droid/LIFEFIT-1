import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, GeneratedPlan } from "../types";

const apiKey = process.env.API_KEY;

// Initialize Gemini Client
// We use the flash model for speed and efficiency in structured data generation
const ai = new GoogleGenAI({ apiKey: apiKey });

export const generateLifeFitPlan = async (profile: UserProfile): Promise<GeneratedPlan> => {
  const modelId = 'gemini-2.5-flash';

  const prompt = `
    Atue como um nutricionista esportivo e personal trainer de classe mundial.
    Crie um plano de 7 dias personalizado para o seguinte perfil:
    
    Idade: ${profile.age}
    Peso: ${profile.weight}kg
    Altura: ${profile.height}cm
    Gênero: ${profile.gender}
    Objetivo: ${profile.goal}
    Nível de Atividade: ${profile.activityLevel}
    Restrições Alimentares/Preferências: ${profile.dietaryRestrictions || "Nenhuma"}

    O plano deve incluir metas de macro e calorias, refeições detalhadas (café, almoço, lanche, jantar) e treino para cada dia.
    Se for dia de descanso, o treino deve ser nulo ou indicar descanso ativo.
    Responda APENAS com o JSON estruturado conforme solicitado.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nutritionSummary: {
              type: Type.OBJECT,
              properties: {
                dailyCaloriesTarget: { type: Type.NUMBER },
                dailyProteinTarget: { type: Type.NUMBER },
                dailyCarbsTarget: { type: Type.NUMBER },
                dailyFatsTarget: { type: Type.NUMBER },
                advice: { type: Type.STRING, description: "Dica geral de saúde em uma frase" },
              },
              required: ["dailyCaloriesTarget", "dailyProteinTarget", "dailyCarbsTarget", "dailyFatsTarget", "advice"]
            },
            weeklyPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayNumber: { type: Type.INTEGER },
                  summary: { type: Type.STRING, description: "Resumo do foco do dia" },
                  meals: {
                    type: Type.OBJECT,
                    properties: {
                      breakfast: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          calories: { type: Type.NUMBER },
                          protein: { type: Type.NUMBER },
                          carbs: { type: Type.NUMBER },
                          fats: { type: Type.NUMBER },
                          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } }
                        }
                      },
                      lunch: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          calories: { type: Type.NUMBER },
                          protein: { type: Type.NUMBER },
                          carbs: { type: Type.NUMBER },
                          fats: { type: Type.NUMBER },
                          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } }
                        }
                      },
                      snack: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          calories: { type: Type.NUMBER },
                          protein: { type: Type.NUMBER },
                          carbs: { type: Type.NUMBER },
                          fats: { type: Type.NUMBER },
                          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } }
                        }
                      },
                      dinner: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          calories: { type: Type.NUMBER },
                          protein: { type: Type.NUMBER },
                          carbs: { type: Type.NUMBER },
                          fats: { type: Type.NUMBER },
                          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } }
                        }
                      }
                    },
                    required: ["breakfast", "lunch", "snack", "dinner"]
                  },
                  workout: {
                    type: Type.OBJECT,
                    nullable: true,
                    properties: {
                      muscleGroup: { type: Type.STRING },
                      durationMinutes: { type: Type.NUMBER },
                      exercises: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            name: { type: Type.STRING },
                            sets: { type: Type.NUMBER },
                            reps: { type: Type.STRING },
                            notes: { type: Type.STRING }
                          }
                        }
                      }
                    }
                  }
                },
                required: ["dayNumber", "meals", "summary"]
              }
            }
          },
          required: ["nutritionSummary", "weeklyPlan"]
        }
      }
    });

    let jsonText = response.text;
    if (!jsonText) throw new Error("No content generated");
    
    // Clean up Markdown code blocks if present to prevent JSON parsing errors
    if (jsonText.includes("```")) {
      jsonText = jsonText.replace(/```json/g, "").replace(/```/g, "").trim();
    }
    
    return JSON.parse(jsonText) as GeneratedPlan;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Falha ao gerar o plano. Tente novamente.");
  }
};