<div align="center">

<a href="https://yuanchung-0439.github.io"><img src="docs/screenshots/home.jpg" alt="個人網站首頁：姓名、定位與三個專案入口" width="100%"></a>

<h1>鍾鎮遠　Chung Zhen Yuan</h1>

<p><b>LLM 系統工程｜地端部署、安全防護與 MLOps</b></p>

<p>國立臺中科技大學資訊工程學系四年級在讀。<br>曾任 LLM 藍隊防禦專題組長，並於產學合作計畫中開發 MLOps 模型治理平台。</p>
<p><code>Python</code> <code>PyTorch</code> <code>LangChain</code> <code>Ollama</code> <code>vLLM</code> <code>MLOps</code> <code>Docker</code></p>

<p>
  <a href="https://yuanchung-0439.github.io"><b>個人網站</b></a>
  ｜
  <a href="https://github.com/yuanchung-0439">GitHub</a>
  ｜
  <a href="mailto:yuanchung0439@gmail.com">Email</a>
</p>

</div>

<br>

## 關於我

國立臺中科技大學資訊工程學系四年級，歷年平均 90.58，全系 99 人中排名第 3。我關心的是 LLM 走出實驗室之後的那一段路：模型怎麼在沒有外網的環境裡跑起來、怎麼擋住個資外洩與提示注入、每一個版本又怎麼留下可以追查的紀錄。

| 關注領域 | 我在做的事 |
|---|---|
| LLM 地端部署與系統整合 | 用 Ollama、vLLM 在內網部署模型，串接前後端、資料庫與偵測服務 |
| LLM 安全 | 個資偵測與遮罩、提示注入與越獄防護、輸出端審查 |
| MLOps | 實驗追蹤、模型版本譜系、評估比較與訓練排程 |

<br>

## 代表專案

### LLM 藍隊防禦

> 大學專題｜組長（三人團隊）｜2025.09 – 2026.11
> [原始碼](https://github.com/yuanchung-0439/LLM-Blue-Team-Defense)｜[平台操作展示（3 分 41 秒）](https://youtu.be/NF91fZv9mG4)

企業導入 LLM 客服或知識庫問答時，難題通常不在模型不夠聰明，而在個資外洩、提示注入與無從稽核。這個專題做的是一道架在應用程式與模型之間的防護層，可在企業內網離線部署：應用程式只要把 API 位址換成這一層（相容 OpenAI 格式），每次對話就會在送進模型前、模型回答後各檢查一次，被擋下或待審的對話交給管理員處置，所有判斷都留下稽核紀錄。

| 評測項目 | 結果 |
|---|---|
| 正常中文句誤判 | **31 → 2** 句（共 78 句；現成 DeBERTa 改為自訓練 mmBERT 分類器） |
| 中文注入攻擊攔截 | **131 / 135**（97.0%） |
| 攻擊成功率 | **2.4% → 0%**（開啟防禦前後，568 筆評測對照） |
| 個資辨識 | 身分證、手機、Email、統編、地址的召回率與精確率皆 **100%** |

數字皆來自專題 repo 內的評測紀錄，測試資料為自建與公開資料集組成的假資料。

`React` `TypeScript` `FastAPI` `PostgreSQL` `Redis` `Presidio` `mmBERT` `Llama Guard 3` `Ollama` `Docker`

### MLOps 模型整合治理平台

> 產學合作－次世代 DocAI 系統開發｜模型運維組｜2026.04 – 2026.11
> [功能操作展示（5 分 43 秒）](https://youtu.be/8HjWjZNORis)｜原始碼屬於合作單位，未公開

模型經過多次微調後，常常說不清楚目前上線的是哪一版、它從哪個版本衍生、用了哪些參數，評測結果也散在各處。這個平台以 MLflow 為追蹤核心，把整條模型生命週期放進同一個地方：

```
資料集登錄 → 微調訓練（全參數／SFT／DPO／LoRA／QLoRA） → MLflow 追蹤 → 評測（模型／RAG／OCR／提示詞） → 放行審核 → 模型登錄
                    ↑
        Optuna 超參數搜尋 ← Cron 排程
```

- **版本可追溯**：每次微調的基礎模型、資料集版本、訓練參數與產出版本串成譜系，任何模型都能回頭查到來源。
- **評測可比較**：四類評測的指標自動寫入 MLflow，不同版本在相同條件下並排比較。
- **放行有證據**：模型登錄時附上評測結果作為放行證據，通過審核才能上線。
- **多種訓練方法**：全參數、SFT、DPO、LoRA 與 QLoRA；QLoRA 在 NVIDIA GPU 以 bitsandbytes、在 Apple 晶片以 MLX 做 4-bit 訓練。
- **訓練自動化**：Optuna 依搜尋空間產生多組試驗，Cron 排程定期執行評測與微調。

`React` `TypeScript` `FastAPI` `PostgreSQL` `MLflow` `PyTorch` `Transformers` `PEFT` `QLoRA` `DPO` `Optuna`

### CatalyFlow

> 個人作品｜獨立開發｜2026.11 – 2026.12
> [原始碼](https://github.com/yuanchung-0439/CatalyFlow)｜[操作展示（2 分 26 秒）](https://youtu.be/lKFSJK-Awcs)

在本機用積木拼出多 Agent 流程的平台。把一個 Agent 接到另一個 Agent 的工具口就是分工；模型全部走本機 Ollama，不需要任何雲端 API 金鑰。`./catalyflow up` 一行指令完成部署，評審模型替輸出打信心分數，低於門檻才送人審，新版本必須在同一份測試集上不退步才能上線。

| 實測項目 | 結果 |
|---|---|
| 從乾淨環境到第一次執行 | **57 秒** |
| 40 份示範文件的人工審核 | **38 份**自動完成，2 份送人審 |
| 改進分類指示後的版本比較 | 正確率 **92.5% → 100%**，退步 0 筆 |
| 提示注入檢查（自寫樣本） | 調整組 **40 / 40**、保留組 **20 / 20** 攔截，誤擋 0 |

`React Flow` `FastAPI` `Redis` `arq` `PostgreSQL` `pgvector` `Ollama` `docling` `Docker`

<br>

## 經歷

| 期間 | 角色 | 內容 |
|---|---|---|
| 2025.09 – 2026.11 | LLM 藍隊防禦專題　組長 | 帶領三人團隊完成可離線部署的 LLM 防護平台 |
| 2026.04 – 2026.11 | 產學合作 DocAI　模型運維組 | 開發 MLOps 模型整合治理平台 |
| 2026.11 – 2026.12 | CatalyFlow　個人作品 | 獨立開發本機多 Agent 流程平台 |
| — | 國樂社　團長兼學生指揮 | 樂曲詮釋、練習安排與公演籌劃，協調各聲部意見 |

其他學習：AI／LLM 技術工作坊（vLLM、LangChain、LangGraph、RAG、Docling 與 OCR 文件處理）、深度學習課程 CNN 影像分類實作。

<br>

## 技能

| 類別 | 工具與技術 |
|---|---|
| LLM 應用 | Ollama、vLLM、LangChain、LangGraph、LangFlow、RAG |
| LLM 安全 | Presidio、mmBERT、LLM Guard |
| MLOps | MLflow、模型微調、超參數優化與排程 |
| 文件智能 | IDP、Docling、OCR |
| 深度學習 | Python、PyTorch、TensorFlow、Keras |
| 開發與部署 | FastAPI、React、PostgreSQL、Docker、Linux、Git／GitHub |

<br>

## 關於這個網站

<table>
  <tr>
    <td width="74%"><img src="docs/screenshots/project.jpg" alt="專案頁：系統架構圖"></td>
    <td width="26%"><img src="docs/screenshots/mobile.jpg" alt="手機版首頁"></td>
  </tr>
  <tr>
    <td align="center"><sub>專案頁：光點沿著資料流動方向移動的系統架構圖</sub></td>
    <td align="center"><sub>手機版</sub></td>
  </tr>
</table>

視覺主題是「量子糾纏 × 化學」。背景的粒子兩兩成對，游標靠近其中一顆時，不論它的夥伴在畫面哪裡，兩顆都會同時被激發；這也是藍隊防禦專案的比喻：輸入與輸出兩端像一對糾纏的粒子，任何一端偵測到風險，整段對話都進入同一套處置流程。

**實作上的取捨**

- **零依賴**：純 HTML、CSS 與原生 ES Modules，沒有框架、沒有建置步驟，也沒有任何 npm 套件。
- **專案獨立展示**：首頁第一屏只放個人介紹，往下捲依序浮現專案卡片、經歷、技能與學歷；點進專案後，每個專案獨佔一個畫面，分成概覽、系統架構、評測成果、技術與分工四個分頁。每個專案有自己的網址（例如 `#/projects/catalyflow`），瀏覽器的上一頁也能用。
- **架構圖**：由頁面內的 JSON 資料產生 SVG，主要流程上的光點依序沿線流動，看得出請求往哪裡走。
- **漸進增強**：關掉 JavaScript 時所有畫面依序顯示，仍能讀完全部內容；影片只顯示縮圖，點擊後才從 youtube-nocookie 載入播放器，切換畫面或分頁時自動停止。
- **無障礙**：分頁支援方向鍵、Home、End；切換畫面時焦點移到標題；系統開啟「減少動態效果」時停止粒子與架構圖光點。
- **可列印**：列印時改成白底黑字，所有畫面與分頁依序印出。
- **快取安全**：CSS 與 JS 的引用帶有依內容產生的版本碼，避免 GitHub Pages 快取造成新舊檔案混用。

<details>
<summary><b>專案結構</b></summary>

```
index.html                 頁面內容
css/style.css              主題、響應式與列印樣式
js/main.js                 初始化各模組
js/router.js               依網址 hash 切換首頁與專案頁，並處理頁內錨點
js/diagram.js              由 JSON 產生架構圖 SVG 與流動光點
js/particles.js            糾纏粒子（純函式 + Canvas 繪製）
js/tabs.js                 分頁切換與鍵盤操作
js/video.js                點擊後才載入 YouTube 播放器，離開時停止
scripts/stamp-assets.mjs   產生 CSS／JS 版本碼
tests/                     內容、互動邏輯與版面規則的單元測試
docs/screenshots/          README 使用的截圖
```

</details>

<details>
<summary><b>本機開發與測試</b></summary>

本機預覽：

```bash
python3 -m http.server 8000
```

開啟 http://localhost:8000

執行測試（需要 Node.js 20 以上，使用內建的測試工具）：

```bash
npm test
```

測試涵蓋：畫面與專案頁結構、上一個／下一個連結、關鍵數字與影片、私人 repo 不放連結、頁面不得出現電話號碼或範例資料、路由與架構圖的產生規則、粒子配對與激發邏輯，以及 CSS／JS 版本碼是否為最新。

修改 CSS 或 JS 後，先更新版本碼再提交；忘記的話 `npm test` 會失敗提醒：

```bash
npm run stamp
```

</details>

<details>
<summary><b>分支與 Commit 規範</b></summary>

| 分支 | 用途 |
|---|---|
| `main` | 對外發布的版本，GitHub Pages 由此部署 |
| `dev` | 整合分支 |
| `feat/*`、`fix/*`、`docs/*` | 單一工作項目，完成後以 `--no-ff` 合併回 `dev` |

Commit 採用 [Conventional Commits](https://www.conventionalcommits.org/)，前綴為英文、描述為繁體中文：

| 前綴 | 用途 |
|---|---|
| `feat` | 新功能或新內容 |
| `fix` | 修正錯誤 |
| `style` | 樣式與版面 |
| `refactor` | 不影響行為的重構 |
| `perf` | 效能改善 |
| `test` | 測試 |
| `docs` | 文件 |
| `chore` | 雜項設定 |

</details>

<br>

## 授權

程式碼以 [MIT License](LICENSE) 釋出；網站中的文字、截圖與個人資料保留所有權利。
