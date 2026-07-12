import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;

// Lazy initialization of Gemini Client to avoid crashing if API key is not present initially
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is missing. Please add your key in Settings > Secrets inside AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Endpoint to analyze a decision
  app.post("/api/analyze", async (req, res) => {
    try {
      const { title, description, options, priorities } = req.body;

      if (!title || !options || !Array.isArray(options) || options.length === 0) {
        return res.status(400).json({
          error: "Missing required fields. Please provide a decision title and at least one option.",
        });
      }

      // Check key existence dynamically
      let ai;
      try {
        ai = getGeminiClient();
      } catch (keyError: any) {
        return res.status(500).json({
          error: keyError.message,
          isConfigError: true,
        });
      }

      const optionsStr = options.join(", ");
      const prioritiesList = Array.isArray(priorities) && priorities.length > 0
        ? priorities.map((p: any) => `- ${p.name} (importance weight: ${p.weight}/5)`).join("\n")
        : "- None specified (use standard criteria)";

      const prompt = `
Analyze the following decision scenario and return a highly objective, structured, and helpful decision breakdown.

Decision Topic: "${title}"
Details / Context: ${description || "No additional context provided."}
Options under consideration: ${optionsStr}

User's Defined Priorities / Criteria:
${prioritiesList}

Perform a comprehensive analysis. You must output a JSON object adhering exactly to the specified JSON schema, containing:
1. "verdict": An overall objective recommendation among the options, a detailed summary explanation, a score (0 to 100 representing strength of recommendation), and 3-4 key deciding factors.
2. "prosCons": A robust, balanced list of pros and cons (aim for 3-5 pros and 3-5 cons per option). Each pro/con item MUST contain:
   - "text": A concise statement of the pro/con.
   - "type": "pro" or "con".
   - "impact": "high", "medium", or "low" impact.
   - "scoreContribution": An integer from -10 to 10. Pros are positive (+2 to +10), cons are negative (-10 to -2). Reflects the relative impact on the decision score.
   - "optionIndex": The 0-based index of the option this point belongs to (referring to the options array provided).
   - "category": The category name (e.g. Cost, Speed, Learning Curve, Health). Include at least some that match user's priorities!
3. "swot": A global SWOT analysis for the decision.
4. "comparison": A grid comparing all options across several critical dimensions (e.g., Cost, Timeline, Effort, Satisfaction, and any of the User's Defined Priorities). Provide a numeric rating (1 to 5) and a descriptive comment explaining the rating for each option.
`;

      const analysisSchema = {
        type: Type.OBJECT,
        properties: {
          verdict: {
            type: Type.OBJECT,
            properties: {
              recommendation: { type: Type.STRING, description: "The name of the recommended option or overall advice" },
              summary: { type: Type.STRING, description: "Executive summary explaining the logic and balance behind this tiebreaker recommendation" },
              score: { type: Type.INTEGER, description: "Confidence score from 0 to 100 where 0-30 is a very weak/neutral recommendation, 31-70 is moderate, and 71-100 is highly clear-cut" },
              keyFactors: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3-4 main deciding factors that tilted the decision"
              }
            },
            required: ["recommendation", "summary", "score", "keyFactors"]
          },
          prosCons: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING, description: "A clear, concise pro or con statement (1 sentence)" },
                type: { type: Type.STRING, description: "Whether this point is a 'pro' or a 'con'", enum: ["pro", "con"] },
                impact: { type: Type.STRING, description: "How major this point is", enum: ["high", "medium", "low"] },
                scoreContribution: { type: Type.INTEGER, description: "Points from -10 to 10. Pros must be positive numbers (e.g. 5), cons must be negative numbers (e.g. -5)." },
                optionIndex: { type: Type.INTEGER, description: "The 0-based index of the option this pro/con belongs to in the original array" },
                category: { type: Type.STRING, description: "Category/topic (e.g. Cost, Growth, Health, Comfort)" }
              },
              required: ["text", "type", "impact", "scoreContribution", "optionIndex", "category"]
            }
          },
          swot: {
            type: Type.OBJECT,
            properties: {
              strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Strengths of top options or proceeding with this path" },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Weaknesses, trade-offs, or initial obstacles" },
              opportunities: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Opportunities, positive long-term side-effects or growth" },
              threats: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Threats, major risks, pitfalls, or potential failure points" }
            },
            required: ["strengths", "weaknesses", "opportunities", "threats"]
          },
          comparison: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                criteria: { type: Type.STRING, description: "The dimension of comparison (e.g. Cost, Learning Curve, Satisfaction)" },
                optionRatings: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      optionName: { type: Type.STRING, description: "Name of the option being graded" },
                      rating: { type: Type.INTEGER, description: "Rating score from 1 (poor) to 5 (excellent)" },
                      comment: { type: Type.STRING, description: "Short explanation for this specific rating" }
                    },
                    required: ["optionName", "rating", "comment"]
                  }
                }
              },
              required: ["criteria", "optionRatings"]
            }
          }
        },
        required: ["verdict", "prosCons", "swot", "comparison"]
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are The Tiebreaker, an elite, unbiased, and incredibly analytical decision companion. Your job is to help users break deadlocks in their decisions. You use structured frameworks (SWOT, Weighted Pros/Cons, Comparison Matrices) to provide highly objective analyses. Never be overly positive or superficial; look deep into the hidden costs, long-term trade-offs, and systemic opportunities of each path. Always output valid JSON strictly conforming to the response schema.",
          responseMimeType: "application/json",
          responseSchema: analysisSchema,
          temperature: 0.2,
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response received from Gemini.");
      }

      const parsedData = JSON.parse(responseText.trim());
      res.json(parsedData);
    } catch (error: any) {
      console.error("Analysis failed:", error);
      res.status(500).json({
        error: error.message || "An unexpected error occurred during analysis.",
      });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
