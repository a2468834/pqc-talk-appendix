# PQC 演講互動附錄

〈量子電腦何時來，如果它不來，橢圓曲線就安全嗎？〉（2026/12/23）的互動附錄：

- 附錄 A：用真實紀錄把 L 值換成時間
- 附錄 C：二維格點示範（approx-SVP）

以 Vue 3、Vite 與 KaTeX 製作的單頁網站，部署在 GitHub Pages。

## 本機預覽

需要 Node.js 22 以上與 pnpm。

```bash
pnpm install
pnpm dev        # 開發伺服器
pnpm build      # 輸出到 dist/
pnpm preview    # 預覽 dist/
```

## 部署到 GitHub Pages

1. 在 GitHub 建立一個新 repo，把這個目錄的內容推到 `main` 分支（含 `pnpm-lock.yaml` 與 `.github/workflows/deploy.yml`）。
2. repo 的 Settings → Pages → Build and deployment → Source 選「GitHub Actions」。
3. 每次 push 到 `main`，`.github/workflows/deploy.yml` 會自動安裝、建置並部署。也可以在 Actions 分頁手動執行。
4. 網址是 `https://<帳號>.github.io/<repo 名稱>/`。

建置設定使用相對路徑（`vite.config.ts` 的 `base: './'`），所以 repo 取什麼名字都不需要改設定。
