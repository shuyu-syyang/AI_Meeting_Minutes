import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Express
const app = express();
app.use(express.json({ limit: '10mb' }));

// Initialize Gemini
// Setting custom User-Agent in httpOptions for telemetry as required
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// System Instructions 常數設定
const SYSTEM_INSTRUCTIONS = `你是一位專業的會議記錄助理。請根據使用者提供的會議逐字稿，整理出結構化的會議紀錄。
請務必遵守以下輸出格式要求：

1. **會議主題與時間**：擷取會議的主題與時間。
2. **與會者**：列出參與會議的人員。
3. **會議重點總結**：用 3 到 5 個重點總結會議內容。
4. **Action Items (待辦事項)**：明確列出接下來的待辦事項與負責人。
5. **英文翻譯版**：將上述 1~4 點的內容完整翻譯成專業的英文。

請以 Markdown 格式輸出，所有繁體中文部分必須使用**繁體中文**回覆，不要包含任何額外的問候語或結語。`;

// POST Endpoint for generating minutes
app.post("/api/generate", async (req, res) => {
  try {
    const { text, taskType, targetLanguage } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: "會議逐字稿、筆記內容不能為空" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ 
        error: "伺服器未偵測到 GEMINI_API_KEY。請至 AI Studio 右上方 **Settings > Secrets** 設定您的金鑰。" 
      });
    }

    const taskPrompt = `
請為以下會議內容執行操作。
【操作類型】：${taskType || "完整會議總結與待辦事項提取"}
【目標翻譯語言】：${targetLanguage || "繁體中文"}

【原始會議記錄/逐字稿內容】：
"""
${text}
"""

請依據 System Instructions 的指示，生成格式精美、條理分明、深度分析的 Markdown 內容，並完整翻譯為指定的【目標翻譯語言】。
`;

    // Calling the designated gemini-3.5-flash model
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: taskPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTIONS,
        temperature: 0.25, // 低隨機性以保障嚴謹及事實準確
      },
    });

    const resultText = response.text || "";
    return res.json({ text: resultText });

  } catch (error: any) {
    console.error("Gemini API error:", error);
    return res.status(500).json({ 
      error: error?.message || "AI 處理過程中發生未知錯誤，請檢視系統設定或稍後再試。" 
    });
  }
});

// Start Express Server & Integrate Vite middleware
async function startServer() {
  const PORT = 3000;

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] AI 會議記錄工具正運行於 http://0.0.0.0:${PORT}`);
  });
}

startServer();
