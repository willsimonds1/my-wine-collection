# My Wine Collection — web app

Includes the original 26 wines, their bottle photographs, searchable and sortable inventory, personal notes, favorites, add/edit/remove wine, and bottle quantities. Initial quantities are unknown; set them as you count. Ratings and drinking dates are reference estimates. Added or edited data and photos are saved in this browser's local storage, not uploaded or synchronized. The collection is included as seed data in the source, so keep the repo private.

## GitHub
Create a private repository, then upload the contents of this ZIP (not the ZIP itself) to the repository root. Do not turn on public GitHub Pages with private data.

## Optional hosting with Render (recommended if you want the included password protection)
1. Connect the private GitHub repository to Render.
2. Create a **Web Service**, not Static Site or Private Service. Use Node and the main branch.
3. Build command: `npm install`. Start command: `npm start`.
4. Under Environment, set APP_USERNAME to your chosen username and APP_PASSWORD to a strong unique password of at least 16 characters. Do not commit these values to GitHub. Choose the plan that fits your needs. A free instance may have cold starts and usage limits.
5. Deploy. Open the supplied HTTPS URL and sign in. The included server checks credentials before serving every asset, including wine photographs. Do not expose the app via plain HTTP on a public network.

Render is optional; any HTTPS Node.js host that supports environment secrets can run this server. The server uses HTTP Basic authentication over HTTPS and does not provide multi-user accounts, cross-device sync, or an offline data cache.

## Local testing
Use Node 20 or later. Set APP_USERNAME and APP_PASSWORD as environment variables in your terminal, then run `npm start` and open http://localhost:10000. For local-only static preview, open index.html or use Python's local HTTP server; static preview has no password protection.

## Install on iPhone
After hosting, open the HTTPS URL in Safari, tap Share, then Add to Home Screen. Use the standalone web-app icon. This is not yet an App Store listing. Browser-local changes can be lost if storage is cleared; keep the original ZIP as your reference copy.
