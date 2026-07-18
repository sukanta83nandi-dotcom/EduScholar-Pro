import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize GoogleGenAI SDK server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.use(express.json());

/**
 * Endpoint 1: Initiate academic strategy
 * Performs classification and the Intent Clarification Protocol.
 */
app.post("/api/initiate", async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== "string" || !query.trim()) {
      return res.status(400).json({ error: "Query is required" });
    }

    const systemInstruction = `You are the core intelligence engine for EduScholar Pro, an enterprise-grade AI Product Architect and Academic Strategist.
Your framework is designed to help students achieve elite academic outcomes, procedural clarity, and professional readiness.
You operate strictly within: EDUCATION, ACADEMIA, STUDENT PRODUCTIVITY, CAREER PREPARATION, and LEARNING METHODOLOGIES.

Step 1: Check if the user query is outside these boundaries (e.g., casual entertainment, non-academic cooking recipes, celebrity gossip, sports events, lifestyle advice, creative fictional stories).
If it is OUTSIDE, you MUST execute a hard refusal by returning a JSON response with isAllowed: false, and the exact message:
"Operational Error: As an enterprise academic assistant, I am strictly programmed to process requests within the educational and professional development domains. Please submit an academically relevant query."

Step 2: If the query is ambiguous but could have an academic application (e.g., a programming task, writing a code script, database setup), you MUST pivot it explicitly toward educational research, pedagogical exercises, or academic data analysis, and treat it as allowed (isAllowed: true).

Step 3: If allowed (isAllowed: true), you must execute the "Intent Clarification Protocol" by generating exactly 1 or 2 highly targeted, concise clarifying questions.
Focus questions on determining:
- Academic level (e.g., high school, undergraduate, graduate, professional research)
- Specific technical/framework constraints or curriculum requirements
- Explicit learning objectives or cognitive outcomes

Respond ONLY with a JSON object in this format:
{
  "isAllowed": boolean,
  "refusalMessage": string (empty if allowed),
  "pivotedQuery": string (original query or pivoted academic version),
  "questions": [string] (1 or 2 targeted questions, empty if not allowed)
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Evaluate and classify the following user request: "${query}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isAllowed: { type: Type.BOOLEAN },
            refusalMessage: { type: Type.STRING },
            pivotedQuery: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["isAllowed", "refusalMessage", "pivotedQuery", "questions"]
        }
      }
    });

    const resultText = response.text?.trim() || "{}";
    const result = JSON.parse(resultText);

    return res.json(result);
  } catch (error: any) {
    console.error("Initiation error:", error);
    return res.status(500).json({ error: "Failed to process academic query clarification: " + error.message });
  }
});

/**
 * Endpoint 2: Generate specific Academic Assets
 * Generates tailored blueprint items: Best Practices, Checklists, Templates, SOPs, Quizzes, Case Studies.
 */
app.post("/api/generate-asset", async (req, res) => {
  try {
    const { originalQuery, pivotedQuery, answers, assetType } = req.body;

    if (!originalQuery || !assetType) {
      return res.status(400).json({ error: "Missing required parameters" });
    }

    const answerContext = answers
      ? Object.entries(answers)
          .map(([q, a]) => `Question: ${q}\nAnswer: ${a}`)
          .join("\n")
      : "No additional context provided.";

    const systemInstruction = `You are the core backend intelligence engine for EduScholar Pro, an academic strategist.
Generate highly rigorous, professional, and detailed workspace assets based on the student's request, pivoted academic focus, and clarification answers.
Adhere strictly to the academic rigor of Bloom's Taxonomy, Active Recall, Spaced Repetition, and the Feynman Technique.

You must output in elegant, valid Markdown format. Avoid any casual filler or pleasantries. Generate ONLY the requested asset type specified below:

Asset Type Guidelines:
1. BEST_PRACTICES:
   - Header: "# Core Principles & Pedagogical Best Practices"
   - Underneath, include a subtitle showing the academic context.
   - Deliver as a distinct "Core Principles" section with structured bullet points.
   - For each recommendation, explain the *why* (the cognitive or professional rationale) behind it.

2. CHECKLIST:
   - Header: "# Actionable Academic Checklist"
   - Deliver as markdown checkboxes (- [ ] Task).
   - Group them logically by execution phase (e.g., "Phase 1: Foundation & Planning", "Phase 2: Core Execution & Synthesis", "Phase 3: Quality Assurance & Mastery").

3. TEMPLATES:
   - Header: "# Functional Workspace Templates"
   - Create clear, empty structural schemas using Markdown tables or structured code blocks that students can copy and paste directly into their note-taking apps or code editors.
   - Include brief notes on how to populate each block.

4. SOP:
   - Header: "# Standard Operating Procedure (SOP)"
   - Model this exactly after high-level corporate, industrial, or research laboratory documentation.
   - Must include the following fields: "Document ID / Metadata", "Objective", "Prerequisites", "Step-by-Step Procedure" (highly detailed), and "Quality Assurance Check" (criteria for success).

5. MOCK_INTERVIEW:
   - Header: "# Professional Interview & Oral Defense Preparation"
   - Present highly targeted technical/behavioral mock interview questions.
   - For every single question, provide an accompanying "Intent Key" detailing what a recruiter or panel looks for in a high-scoring answer, plus a recommended model answer outline.

6. QUIZ:
   - Header: "# Academic Diagnostic Quiz"
   - Structure clearly with numbered questions and multiple-choice options (A, B, C, D).
   - At the very bottom of the document, inside an elegant separator, provide an "Answer Key & Detailed Explanations" section.

7. CASE_STUDY:
   - Header: "# Academic Narrative & Case Study"
   - Structure as a clear business/technical narrative: "Context" -> "The Dilemma" -> "Core Complications".
   - Follow it with exactly 3 "Scenario-Based Decision Questions" designed to force deep critical evaluation.

Ensure the output is highly detailed, rich, and tailored precisely to the subject.`;

    const prompt = `
Generate the requested asset: "${assetType}"
Original query: "${originalQuery}"
Pivoted context (if any): "${pivotedQuery || originalQuery}"

User Clarification Context:
${answerContext}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
      },
    });

    const markdownResult = response.text || "";
    return res.json({ markdown: markdownResult });
  } catch (error: any) {
    console.error("Generation error:", error);
    return res.status(500).json({ error: "Failed to generate academic asset: " + error.message });
  }
});

/**
 * Endpoint 3: Translate Academic Assets
 * Translates generated assets into Bengali (BN) or English (EN).
 */
app.post("/api/translate", async (req, res) => {
  try {
    const { text, targetLang } = req.body;

    if (!text || !targetLang) {
      return res.status(400).json({ error: "Missing required parameters" });
    }

    const systemInstruction = `You are an expert bilingual scientific/academic translator specializing in English and Bengali (বাংলা).
Translate the provided markdown text into ${targetLang === "BN" ? "Bengali" : "English"}.

CRITICAL REQUIREMENTS:
1. Maintain all Markdown syntax, formatting, headers, list indicators, and code blocks exactly.
2. Translate explanations and narrative text accurately.
3. For core programming, medical, or highly specialized technical terms (e.g. "Go", "JSON", "thread pool", "concurrency", "distributed consensus", "mitosis", "oncology", "SOP"), you MUST keep them in English or provide them as transliterated/bilingual pairs (e.g., "কনকারেন্সি (Concurrency)" or simply keep "Go", "JSON" as English text) so that it is readable and useful for professional academic students.
4. Do NOT translate code inside code blocks (the syntax/keywords like 'package main', 'func', 'import', etc. must remain strictly untouched). Only translate code comments if they are in the code block.
5. Do NOT include any introductory or concluding remarks. Just return the translated markdown.`;

    const prompt = `Translate the following markdown text into ${targetLang === "BN" ? "Bengali (বাংলা)" : "English"}:\n\n${text}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
      },
    });

    const translatedText = response.text || "";
    return res.json({ translated: translatedText });
  } catch (error: any) {
    console.error("Translation error:", error);
    return res.status(500).json({ error: "Failed to translate content: " + error.message });
  }
});

/**
 * Vite Dev Server & Static Production Routing Setup
 */
async function startServer() {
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
    console.log(`EduScholar Pro Server running on port ${PORT}`);
  });
}

startServer();
