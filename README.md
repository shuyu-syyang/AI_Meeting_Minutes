# AI Meeting Minutes

這是一個 React + Vite + Express 的會議記錄生成專案，使用 Google Gemini API 進行文字生成。

## Run Locally

**Prerequisites:** Node.js

1. 安裝依賴：
   `npm install`
2. 建立 `.env`，並設定 `GEMINI_API_KEY`：
   ```env
   GEMINI_API_KEY=你的_gemini_api_key
   PORT=3000
   NODE_ENV=development
   ```
3. 啟動開發伺服器：
   `npm run dev`

## Build / Production

1. 建置前端與後端：
   `npm run build`
2. 啟動生產環境伺服器：
   `npm start`

## 注意

- 請勿將 `.env` 提交至版本控制。  
- `GEMINI_API_KEY` 為本專案必要環境變數。  
