import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-4-hydrogen";

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function buildMultimodalContents(
  promptText: string,
  imageBase64?: string,
  mimeType?: string
) {
  const parts: Array<
    | { text: string }
    | { inlineData: { mimeType: string; data: string } }
  > = [];

  if (imageBase64 && mimeType) {
    const cleanData = imageBase64.includes(",")
      ? imageBase64.split(",")[1]
      : imageBase64;
    parts.push({
      inlineData: {
        mimeType,
        data: cleanData,
      },
    });
  }

  parts.push({ text: promptText });
  return { parts };
}

function handleGeminiError(err: unknown, res: express.Response) {
  const message =
    err instanceof Error ? err.message : "Failed to process AI request.";
  const statusMatch = message.match(/\b(400|403|404|429|500|503)\b/);
  const statusCode = statusMatch ? Number(statusMatch[1]) : 500;
  res.status(statusCode >= 400 && statusCode < 600 ? statusCode : 500).json({
    error: message,
  });
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", model: MODEL_NAME });
  });

  // 1. Everyday Expense & Receipt Analyzer (Multimodal + System Instruction + Structured Output)
  app.post("/api/solve/expense", async (req, res) => {
    try {
      const { imageBase64, mimeType, textNote, splitCount = 1, language = "id" } =
        req.body as {
          imageBase64?: string;
          mimeType?: string;
          textNote?: string;
          splitCount?: number;
          language?: "id" | "en";
        };

      if (!imageBase64 && !textNote?.trim()) {
        res.status(400).json({
          error:
            language === "en"
              ? "Please upload a receipt photo or enter an expense note."
              : "Silakan unggah foto struk atau masukkan catatan pengeluaran.",
        });
        return;
      }

      const ai = getAiClient();
      const safeSplit = Math.max(1, Math.min(20, Number(splitCount) || 1));

      const langInstruction =
        language === "en"
          ? "Respond with all descriptive text, category names, and savingsTip in clear natural English."
          : "Tulis semua deskripsi, nama kategori, dan saran penghematan dalam Bahasa Indonesia yang alami dan praktis.";

      const todayStr = new Date().toISOString().slice(0, 10);
      const systemInstruction = `You are a practical daily personal finance assistant for everyday households and students.
Today's date is ${todayStr}.
Analyze the provided receipt image and/or text note accurately.
Extract every purchased item, quantity, and price in Indonesian Rupiah (IDR) unless another currency is explicitly shown on the receipt.
Categorize each item into one of: Pokok & Dapur, Konsumsi & Minuman, Transportasi, Tagihan & Utilitas, Rumah Tangga, Lainnya (or English equivalents if English is requested).
Compute subtotal, tax/service if present, total, and divide the total cleanly by ${safeSplit} person(s) for split-bill fairness.
If no date is present in the input, use ${todayStr}.
Provide one concrete, realistic everyday savings tip based on the actual items bought.
${langInstruction}`;

      const promptText = textNote?.trim()
        ? `Analyze this expense (today is ${todayStr}). User note: "${textNote.trim()}". Split bill among ${safeSplit} person(s).`
        : `Extract all items, prices, merchant, date (fallback ${todayStr}), and totals from this receipt image. Split bill among ${safeSplit} person(s).`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: buildMultimodalContents(promptText, imageBase64, mimeType),
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              merchant: {
                type: Type.STRING,
                description: "Store or merchant name, or 'Catatan Harian' if manual note.",
              },
              date: {
                type: Type.STRING,
                description: "Date found on receipt or today's date in YYYY-MM-DD format.",
              },
              currency: {
                type: Type.STRING,
                description: "Currency code, e.g., IDR.",
              },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    quantity: { type: Type.NUMBER },
                    unitPrice: { type: Type.NUMBER },
                    totalPrice: { type: Type.NUMBER },
                    category: { type: Type.STRING },
                  },
                  required: ["name", "quantity", "unitPrice", "totalPrice", "category"],
                },
              },
              subtotal: { type: Type.NUMBER },
              tax: { type: Type.NUMBER },
              total: { type: Type.NUMBER },
              splitCount: { type: Type.INTEGER },
              perPersonAmount: { type: Type.NUMBER },
              savingsTip: {
                type: Type.STRING,
                description: "One practical, specific everyday tip to save money based on these items.",
              },
            },
            required: [
              "merchant",
              "date",
              "currency",
              "items",
              "subtotal",
              "tax",
              "total",
              "splitCount",
              "perPersonAmount",
              "savingsTip",
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (err) {
      handleGeminiError(err, res);
    }
  });

  // 2. Fridge / Pantry to Practical Meal & Shopping Plan
  app.post("/api/solve/pantry", async (req, res) => {
    try {
      const {
        imageBase64,
        mimeType,
        textNote,
        servings = 2,
        dietaryPref = "Rumahan Cepat",
        language = "id",
      } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        textNote?: string;
        servings?: number;
        dietaryPref?: string;
        language?: "id" | "en";
      };

      if (!imageBase64 && !textNote?.trim()) {
        res.status(400).json({
          error:
            language === "en"
              ? "Please upload a kitchen/fridge photo or list available ingredients."
              : "Silakan unggah foto bahan dapur/kulkas atau tuliskan bahan yang tersedia.",
        });
        return;
      }

      const ai = getAiClient();
      const safeServings = Math.max(1, Math.min(10, Number(servings) || 2));

      const langInstruction =
        language === "en"
          ? "Respond in clear, natural English."
          : "Berikan seluruh hasil dalam Bahasa Indonesia yang praktis dan mudah diikuti di dapur rumah.";

      const systemInstruction = `You are a practical home cooking & zero-food-waste kitchen assistant.
Identify every visible or mentioned ingredient accurately.
Propose 3 realistic, everyday home-cooked recipes that maximize the ingredients already on hand for ${safeServings} servings, matching preference: "${dietaryPref}".
Keep missing ingredients minimal and budget-friendly, estimating approximate local market price in IDR.
Provide a concise food-waste reduction or storage tip for the detected perishable items.
${langInstruction}`;

      const promptText = textNote?.trim()
        ? `Available ingredients & context: "${textNote.trim()}". Servings: ${safeServings}. Preference: ${dietaryPref}.`
        : `Identify the ingredients in this photo and suggest 3 practical home meals for ${safeServings} servings (${dietaryPref}).`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: buildMultimodalContents(promptText, imageBase64, mimeType),
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedIngredients: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    estimatedAmount: { type: Type.STRING },
                    freshnessNote: { type: Type.STRING },
                  },
                  required: ["name", "estimatedAmount", "freshnessNote"],
                },
              },
              recipes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    prepMinutes: { type: Type.INTEGER },
                    difficulty: { type: Type.STRING },
                    usesIngredients: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    missingIngredients: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          item: { type: Type.STRING },
                          estimatedCostIdr: { type: Type.NUMBER },
                        },
                        required: ["item", "estimatedCostIdr"],
                      },
                    },
                    steps: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: [
                    "title",
                    "prepMinutes",
                    "difficulty",
                    "usesIngredients",
                    "missingIngredients",
                    "steps",
                  ],
                },
              },
              wasteReductionTip: { type: Type.STRING },
            },
            required: ["detectedIngredients", "recipes", "wasteReductionTip"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (err) {
      handleGeminiError(err, res);
    }
  });

  // 3. Daily Tasks & Handwritten Notes Organizer
  app.post("/api/solve/tasks", async (req, res) => {
    try {
      const {
        imageBase64,
        mimeType,
        textNote,
        availableHours = 4,
        language = "id",
      } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        textNote?: string;
        availableHours?: number;
        language?: "id" | "en";
      };

      if (!imageBase64 && !textNote?.trim()) {
        res.status(400).json({
          error:
            language === "en"
              ? "Please upload a photo of your notes or type your daily tasks."
              : "Silakan unggah foto catatan tugas atau ketik daftar kegiatan Anda.",
        });
        return;
      }

      const ai = getAiClient();
      const safeHours = Math.max(1, Math.min(16, Number(availableHours) || 4));

      const langInstruction =
        language === "en"
          ? "Respond in clear, natural English. Use quadrant values: 'Urgent & Important', 'Scheduled', 'Quick (<10m)', or 'Deferrable'."
          : "Berikan seluruh hasil dalam Bahasa Indonesia yang jelas. Gunakan nilai kuadran persis salah satu dari: 'Penting & Mendesak', 'Terjadwal', 'Cepat (<10m)', atau 'Bisa Ditunda'.";

      const systemInstruction = `You are a calm, practical daily productivity and household errands organizer.
Extract every task from the handwritten photo and/or messy text note.
Organize tasks into an actionable priority plan fitting within ${safeHours} available hours today.
Assign realistic duration in minutes, recommended time slot, category (Rumah Tangga, Tagihan & Admin, Kerja / Belajar, Belanja / Luar Rumah), and a concrete first action step so the user can start immediately without procrastination.
${langInstruction}`;

      const promptText = textNote?.trim()
        ? `Organize these tasks for today (${safeHours} hours available): "${textNote.trim()}"`
        : `Read the handwritten tasks in this image and organize them into a practical priority plan for ${safeHours} available hours today.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: buildMultimodalContents(promptText, imageBase64, mimeType),
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              totalEstimatedMinutes: { type: Type.INTEGER },
              tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    quadrant: { type: Type.STRING },
                    category: { type: Type.STRING },
                    estimatedMinutes: { type: Type.INTEGER },
                    bestTimeSlot: { type: Type.STRING },
                    firstActionStep: { type: Type.STRING },
                  },
                  required: [
                    "title",
                    "quadrant",
                    "category",
                    "estimatedMinutes",
                    "bestTimeSlot",
                    "firstActionStep",
                  ],
                },
              },
              focusAdvice: { type: Type.STRING },
            },
            required: ["summary", "totalEstimatedMinutes", "tasks", "focusAdvice"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (err) {
      handleGeminiError(err, res);
    }
  });

  // Vite dev middleware vs Production static serving (Cloud Run ready)
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("/{*path}", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp();
