# Monetjury

Open the extracted folder containing package.json in VS Code. Use Node.js 22 or 24. In Terminal > New Terminal run npm ci and then npm run dev. Open the local URL printed by Vite.

The six-question policy review, local script comparison and report history work without credentials. Use Print / PDF to save a copy outside the browser. Saved reports include only answers and date, with a limit of 20 on this browser. Clearing site data removes them.

## Optional channel lookup

Enable YouTube Data API v3 in Google Cloud. Create a new server key restricted to that API. For development copy .env.example to .env.local and fill in YOUTUBE_API_KEY, then restart Vite. Keep this file private. Never use a VITE_ prefix. No key is included.

## Vercel

Upload the contents of this folder to a GitHub repository, including api, public and the root files. Import it in Vercel with the Vite preset. Set YOUTUBE_API_KEY under Environment Variables if enabling channel reference. Deploy or redeploy after a change. Test with a public handle. Review your usage limits, restrict requests to /api/channel if needed and update your privacy notice for your hosting and analytics choices before launch.

## Method and maintenance

The server retrieves a public channel and up to six recent uploads as visual references. The audit module accepts only answers supplied by the visitor. It cannot detect strikes, verify rights, analyze video footage or estimate a YouTube decision. The overall priority uses the highest reported concern across the six topics. Individual video ad suitability is distinct from channel eligibility. Script overlap uses shared unique five-word sequences divided by the smaller set. It has no effect on policy results. It works best with space-separated words.

Review questions and links in audit.js when YouTube changes its policies. There is no automatic policy monitoring. The app has no tracking scripts, accounts or database. The server and Google may log channel requests. Before launch review the YouTube API developer policies and the YouTube Help pages linked in each report.

Run npm test and npm run build. Automated tests use simulated API responses.
