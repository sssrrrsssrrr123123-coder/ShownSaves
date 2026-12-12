# ShownSaves — Personal Money Planner

An independently written personal finance tracker with ShownSaves branding.

## Features
- Dashboard with total balance, monthly income, expenses and savings
- Add, edit, delete, search and filter transactions
- Monthly category budgets with progress indicators
- Savings goals and progress tracking
- Spending category overview
- Currency preference: INR, USD, EUR, GBP and AED
- JSON backup/restore and CSV transaction export
- Responsive mobile-friendly interface
- Installable Progressive Web App (PWA) with basic offline caching

## Publish on GitHub Pages
1. Upload the **contents** of this folder to the root of your GitHub repository.
2. Keep `index.html`, `style.css`, `app.js`, `manifest.json` and `service-worker.js` in the repository root.
3. Keep the two PNG icons inside a folder named `icons`.
4. In GitHub, open **Settings → Pages**.
5. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/(root)`, then Save.
6. Wait for GitHub Pages to publish, then open the Pages URL shown there.

## Data and privacy
This starter stores records in browser localStorage on the current device/browser. It does not connect to banks or send transaction data to a server. Clearing browser storage can erase records. Download backups regularly. Do not enter bank passwords, card numbers or other sensitive credentials.

## Notes
- HTTPS hosting is needed for service-worker and PWA installation features; GitHub Pages provides HTTPS.
- The app is a manual tracker, not a bank-connected financial service.
- Review third-party font/network usage and any applicable hosting terms before public or commercial release.
