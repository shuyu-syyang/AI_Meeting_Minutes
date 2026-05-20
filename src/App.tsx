import { useState } from "react";
import { 
  Sparkles, 
  FileText, 
  Languages, 
  Copy, 
  Check, 
  Trash2, 
  Play, 
  Download, 
  AlertCircle, 
  Loader2, 
  Lightbulb, 
  Bookmark,
  ChevronRight
} from "lucide-react";
import Markdown from "react-markdown";

// 內建的示範會議逐字稿：提供使用者能快速一鍵載入體驗
const DEMO_TRANSCRIPT = `主席 (Leo)：各位好，今天我們召開 Q3 智慧音箱產品線的迭代討論會。主要的議題有三個：新品外觀設計、音質演算法 Bug 修正進度，以及行銷推廣排程。

硬體工程師 (Sara)：我先報告外觀。目前我們的金屬網罩打樣已經出來了，散熱和防塵效果符合預期，但成本比上一代高了 15%。我們打算在下週三前評估改用鋁合金陽極氧化，看能不能把成本壓低 10% 左右。

軟體工程師 (Ken)：音質演算法的低音破音 Bug 我們找到了，主要是在 120Hz 頻段的增益過載。我昨天寫好了一個動態範圍控制 (DRC) 的修正補丁，測試結果很好。我預計會在週五下午 3 點前推動到測試分支，請 QA 團隊下週一開始做完整相容性測試。

行銷經理 (Amy)：行銷部分，新品發佈會我們暫定於 9 月 15 日舉辦。我們需要研發小組在 8 月 20 日前提供「可運作的 DEMO 機 3 台」給行銷 team，以便我們拍攝宣傳影片和邀請 KOL 體驗。這時間點對 Sara 和 Ken 有困難嗎？

硬體工程師 (Sara)：8 月 20 日出 3 台沒問題，我可以用 3D 列印加手工打磨機外殼先頂替，外觀與量產機有 95% 相似度。

軟體工程師 (Ken)：我會確保 8 月 15 日前把發布版本固件刷入，保障 Demo 運作流程流暢，不會當機。

主席 (Leo)：很好。那我們今天達成三個主要決議：
1. Sara 在下週三 (8/25) 前提供鋁合金陽極氧化成本效益報告。
2. Ken 在本週五 (8/20) 將演算法 Bug 修正補丁推進至測試分支，QA team (由小張負責) 於下週一 (8/23) 啟動測試。
3. 研發團隊在 8/20 前提供 3 台 Demo 測試機給 Amy，確保 9/15 發佈會宣傳影片能如期開拍。

今天會議到此結束，謝謝大家！`;

export default function App() {
  const [text, setText] = useState<string>("");
  const [taskType, setTaskType] = useState<string>("完整會議紀錄（含詳細摘要、決議與待辦事項）");
  const [targetLanguage, setTargetLanguage] = useState<string>("繁體中文");
  const [result, setResult] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // 快捷載入示範資料
  const handleLoadDemo = () => {
    setText(DEMO_TRANSCRIPT);
    setError("");
  };

  // 清除輸入內容
  const handleClear = () => {
    setText("");
    setError("");
  };

  // 估算會議長度與閱讀時間
  const wordCount = text.length;
  const minutesToRead = Math.ceil(wordCount / 400) || 0;

  // 提交給 AI 進行生成與翻譯
  const handleGenerate = async () => {
    if (!text.trim()) {
      setError("您的會議逐字稿內容是空的，請先貼上內容或一鍵載入示範資料！");
      return;
    }

    setIsLoading(true);
    setError("");
    setResult("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          taskType,
          targetLanguage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "連線或 AI 處理解析發生問題。");
      }

      setResult(data.text || "AI 沒有返回任何結果。");
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "伺服器目前忙碌中或 API 金鑰配置有誤，請稍後重試。");
    } finally {
      setIsLoading(false);
    }
  };

  // 一鍵複製
  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("無法複製到剪貼簿", err);
    }
  };

  // 儲存導出 Markdown (.md)
  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `會議總結及翻譯_${new Date().toISOString().slice(0, 10)}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 flex flex-col" id="main-container">
      {/* Top Navigation Bar: Clean Minimalism */}
      <nav className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200/80 shadow-xs" id="headerSection">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-sm shadow-indigo-200">AI</div>
          <div>
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-800 flex items-center gap-2" id="app-title">
              AI 會議助理
              <span className="text-slate-400 font-normal text-xs sm:text-sm">v2.0</span>
            </h1>
            <p className="text-[10px] sm:text-[11px] text-slate-400 hidden sm:block" id="app-subtitle">
              採用 Gemini 3.5 Flash 處理
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-6">
          <div className="flex items-center gap-2 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-[10px] sm:text-xs text-emerald-700 font-medium whitespace-nowrap">Gemini 已連線</span>
          </div>

          <button
            type="button"
            id="btn-load-demo"
            onClick={handleLoadDemo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 shadow-xs transition-all hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 cursor-pointer"
          >
            <Play className="h-3 w-3 text-indigo-600 fill-indigo-600" />
            載入範例
          </button>

          {text && (
            <button
              type="button"
              id="btn-clear-text"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-600 shadow-xs transition-all hover:bg-rose-50 hover:text-rose-700 active:bg-rose-100/80 cursor-pointer"
            >
              <Trash2 className="h-3 w-3" />
              清除
            </button>
          )}
        </div>
      </nav>

      {/* 主體雙欄排版 (Clean Minimalism Split Pane) */}
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex-1 flex flex-col" id="mainSection">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 flex-grow">
          
          {/* 左欄：輸入與設定區 */}
          <section className="flex flex-col h-full space-y-4" id="inputSection">
            <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs flex-1">
              
              {/* 標題與字數統計 */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">會議逐字稿與筆記</h2>
                </div>
                {wordCount > 0 && (
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>字數：<strong className="text-slate-600 font-medium">{wordCount}</strong> 字</span>
                    <span className="text-slate-300">|</span>
                    <span>預計閱讀：<strong className="text-slate-700 font-medium">{minutesToRead}</strong> 分鐘</span>
                  </div>
                )}
              </div>

              {/* 大型輸入域 */}
              <div className="relative flex-grow min-h-[300px] flex flex-col">
                <textarea
                  id="textarea-input"
                  className="w-full flex-grow rounded-xl border border-slate-200 bg-[#F8FAFC]/50 p-4 font-normal text-slate-700 placeholder-slate-400 outline-hidden transition-all focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500/20 text-sm leading-relaxed"
                  placeholder="請在此貼上會議對話、逐字稿，或手動鍵入任何凌亂重點..."
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    if (error) setError("");
                  }}
                />
                {wordCount === 0 && (
                  <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center justify-center gap-2 text-center text-slate-300">
                    <Bookmark className="h-6 w-6 text-slate-300 animate-pulse" />
                    <span className="text-xs font-medium tracking-wide">貼上逐字稿立即開始</span>
                  </div>
                )}
              </div>

              {/* 設定面板：操作與翻譯 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-100 bg-[#F8FAFC] p-4" id="settingsPanel">
                
                {/* 1. 操作選項 (任務類別) */}
                <div>
                  <label htmlFor="select-task" className="mb-1.5 block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    AI 生成模式設定
                  </label>
                  <select
                    id="select-task"
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value)}
                    className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-hidden transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 cursor-pointer"
                  >
                    <option value="完整會議紀錄（含詳細摘要、決議與待辦事項）">完整會議紀錄（含詳細摘要、決議與待辦事項）</option>
                    <option value="提取關鍵「決議案」（Decisions Only）">提取關鍵「決議案」（Decisions Only）</option>
                    <option value="團隊行動與工作分工表（Action Items）">團隊行動與工作分工表（Action Items）</option>
                    <option value="極簡核心重點摘要（一分鐘電梯簡報版）">極簡核心重點摘要（一分鐘電梯簡報版）</option>
                    <option value="會議原始討論大綱與發言點整理">會議原始討論大綱與發言點整理</option>
                  </select>
                </div>

                {/* 2. 目標翻譯語言 */}
                <div>
                  <label htmlFor="select-lang" className="mb-1.5 block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    翻譯目標語言
                  </label>
                  <select
                    id="select-lang"
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-hidden transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 cursor-pointer"
                  >
                    <option value="繁體中文">繁體中文 (Taiwanese)</option>
                    <option value="英文 (English)">英文 (English)</option>
                    <option value="日文 (日本語)">日文 (日本語)</option>
                    <option value="韓文 (한국어)">韓文 (한국어)</option>
                    <option value="法文 (Français)">法文 (Français)</option>
                    <option value="西班牙文 (Español)">西班牙文 (Español)</option>
                    <option value="德文 (Deutsch)">德文 (Deutsch)</option>
                  </select>
                </div>
              </div>

              {/* 錯誤資訊顯示 */}
              {error && (
                <div className="flex gap-2 rounded-xl border border-rose-100 bg-rose-50 p-3.5 text-xs text-rose-800 animate-fade-in" id="errorBlock">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                  <div className="flex-1 font-normal leading-relaxed">{error}</div>
                </div>
              )}

              {/* 主要送出按鈕 */}
              <button
                type="button"
                id="btn-generate"
                disabled={isLoading || !text.trim()}
                onClick={handleGenerate}
                className="group relative flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-100 transition-all select-none hover:bg-slate-55 flex hover:bg-indigo-700 hover:shadow-indigo-200 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>AI 深度處理中... 預估需 5 ~ 8 秒</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-indigo-200 transition-transform group-hover:rotate-12" />
                    <span>生成會議記錄並進行翻譯</span>
                    <ChevronRight className="h-4 w-4 text-indigo-200 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>

              {/* 底部提示 */}
              <div className="flex items-start gap-2 rounded-lg border border-slate-100 bg-indigo-50/10 p-3 text-[11px] text-slate-400 leading-relaxed">
                <Lightbulb className="h-3.5 w-3.5 shrink-0 text-indigo-500 mt-0.5" />
                <span>
                  本機採用 Gemini 安全伺服器端架構，為敏感的企業會議數據提供高規格隱私與合規守密保障。
                </span>
              </div>

            </div>
          </section>

          {/* 右欄：AI 結果輸出顯示區 */}
          <section className="flex flex-col h-full" id="outputSection">
            <div className="flex h-full min-h-[500px] flex-col rounded-xl border border-slate-200 bg-white shadow-xs flex-grow">
              
              {/* 控制面板 & Header */}
              <div className="flex items-center justify-between border-b border-slate-200 bg-[#F8FAFC] px-6 py-4 rounded-t-xl">
                <div className="flex items-center gap-2">
                  <Languages className="h-4 w-4 text-indigo-600" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    AI 智慧處理結果
                  </span>
                </div>

                {/* 操作：複製與下載 */}
                {result && (
                  <div className="flex items-center gap-2">
                    {/* 一鍵複製 */}
                    <button
                      type="button"
                      id="btn-copy-result"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="text-emerald-700">已複製全文！</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-slate-400" />
                          <span>一鍵複製</span>
                        </>
                      )}
                    </button>
                    {/* 導出 MD */}
                    <button
                      type="button"
                      id="btn-export-md"
                      onClick={handleDownload}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5 text-slate-400" />
                      <span>導出 (.md)</span>
                    </button>
                  </div>
                )}
              </div>

              {/* 結果內文 */}
              <div className="flex-grow p-6 overflow-y-auto">
                {isLoading ? (
                  /* Loading 骨架屏 */
                  <div className="space-y-4 animate-pulse py-4" id="skeletonLoader">
                    <div className="h-4 w-1/4 rounded-sm bg-slate-200" />
                    <div className="h-[2px] bg-slate-100 rounded-sm w-full my-6" />
                    <div className="space-y-3">
                      <div className="h-4 w-11/12 rounded-sm bg-slate-200" />
                      <div className="h-4 w-full rounded-sm bg-slate-200" />
                      <div className="h-4 w-10/12 rounded-sm bg-slate-200" />
                    </div>
                    <div className="h-[2px] bg-slate-100 rounded-sm w-full my-6" />
                    <div className="space-y-3">
                      <div className="h-4 w-1/3 rounded-sm bg-slate-200" />
                      <div className="h-4 w-9/12 rounded-sm bg-slate-200" />
                      <div className="h-4 w-10/12 rounded-sm bg-slate-200" />
                    </div>
                    <div className="mt-12 text-center text-xs text-slate-400">
                      高智商 AI 助理正在解析語義、提取關鍵項目並執行極簡高雅翻譯，請稍候...
                    </div>
                  </div>
                ) : result ? (
                  /* 具有客製化 CSS Class 渲染 Markdown 效果 */
                  <div className="markdown-body prose-container animate-fade-in" id="markdownResult">
                    <Markdown>{result}</Markdown>
                  </div>
                ) : (
                  /* 尚未產生任何內容的 Empty State（空狀態頁） */
                  <div className="flex h-full flex-col items-center justify-center py-16 px-4 text-center" id="emptyStatePanel">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-slate-50 text-slate-300 border border-slate-100 shadow-xs">
                      <Sparkles className="h-6 w-6 text-indigo-400 animate-pulse" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-800">等待進行 AI 提煉與翻譯</h3>
                    <p className="mt-1.5 max-w-sm text-xs text-slate-400 leading-relaxed">
                      請在左側輸入、編輯或載入原始對話逐字稿，點擊開始按鈕後，優雅完整的會議總結與商務多國語言翻譯將在此呈現。
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                      <span className="inline-flex items-center rounded-full bg-slate-50 border border-slate-200 px-2.5 py-1 text-[10px] font-medium text-slate-500">
                        會議資訊
                      </span>
                      <span className="inline-flex items-center rounded-full bg-slate-50 border border-slate-200 px-2.5 py-1 text-[10px] font-medium text-slate-500">
                        核心提煉
                      </span>
                      <span className="inline-flex items-center rounded-full bg-slate-50 border border-slate-200 px-2.5 py-1 text-[10px] font-medium text-slate-500">
                        決議 & 待辦行動
                      </span>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </section>

        </div>
      </main>

      {/* Footer Status Bar: Clean Minimalism */}
      <footer className="px-6 py-3.5 bg-slate-100 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-400 text-xs shadow-inner" id="footerSection">
        <div className="flex flex-wrap gap-4 justify-center sm:justify-start">
          <span className="text-[10px] text-slate-450 font-mono">SYSTEM_INSTRUCTIONS: PRO_MEETING_RECORDER_V1</span>
          <span className="text-[10px] text-slate-450 font-mono hidden md:inline">|</span>
          <span className="text-[10px] text-slate-450 font-mono">TEMPERATURE: 0.25 (STABLE)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-[10px] px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md font-bold border border-indigo-100">
            語系：{targetLanguage}
          </div>
          <div className="text-[10px] px-2 py-0.5 bg-slate-200 text-slate-600 rounded-md font-bold">
            模式：智慧雙語提煉
          </div>
        </div>
      </footer>
    </div>
  );
}
