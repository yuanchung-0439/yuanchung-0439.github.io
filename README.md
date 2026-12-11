# 鍾鎮遠｜個人網站

🔗 https://yuanchung-0439.github.io

以「量子糾纏 × 化學」為視覺主題的個人介紹網站。背景的粒子兩兩成對：游標靠近其中一顆時，不論它的夥伴在畫面哪裡，兩顆都會同時被激發。經歷沿著一條反應路徑展開，代表專案以「輸入與輸出兩端糾纏」的概念說明。

## 設計原則

- **內容優先**：打開就看得到姓名、定位與聯絡方式；特效只放在背景與細節。
- **不依賴框架**：純 HTML、CSS 與原生 ES Modules，沒有建置步驟，也沒有任何 npm 套件。
- **無 JavaScript 也能閱讀**：進場動畫的隱藏狀態只在 JS 啟用時生效。
- **顧及動態敏感**：系統開啟「減少動態效果」時不播放動畫；分頁切到背景時暫停繪製。
- **可列印**：列印時自動切換成白底黑字的版面。

## 專案結構

```
index.html              頁面內容
css/style.css           主題、響應式與列印樣式
js/particles.js         糾纏粒子（純函式 + Canvas 繪製）
js/video.js             影片點擊後才載入 YouTube 播放器
js/tabs.js              分頁切換、長清單收合、總覽方塊跳轉
js/main.js              捲動進場、導覽列高亮
tests/                  內容檢查與粒子邏輯的單元測試
```

## 本機預覽

```bash
python3 -m http.server 8000
```

開啟 http://localhost:8000

## 測試

需要 Node.js 20 以上，使用內建的測試工具：

```bash
npm test
```

測試內容包括：各區塊與關鍵資訊是否存在、頁面中不得出現電話號碼、粒子的配對與激發邏輯，以及 CSS／JS 版本碼是否為最新。

## 更新 CSS 或 JS 後

GitHub Pages 會讓瀏覽器快取靜態檔 10 分鐘。為了避免更新後出現「新的 HTML 搭配舊的 CSS」而排版錯亂，`index.html` 與 `js/main.js` 引用檔案時都會帶上依內容產生的版本碼。修改 CSS 或 JS 後，請先執行：

```bash
npm run stamp
```

忘記執行的話 `npm test` 會失敗並提醒。

## Commit 規範

採用 [Conventional Commits](https://www.conventionalcommits.org/)：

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

## 授權

程式碼以 [MIT License](LICENSE) 釋出；履歷中的文字內容與個人資料保留所有權利。
