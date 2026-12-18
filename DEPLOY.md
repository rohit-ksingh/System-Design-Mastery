# Deploy to GitHub Pages

Create an empty GitHub repository. Upload the contents of this folder, including `.github/workflows/pages.yml`, with `index.html` at the repository root.

From PowerShell in this folder, substitute your repository URL and run

```powershell
git init
git add .
git commit -m "Deploy System Design Mastery"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/system-design-mastery.git
git push -u origin main
```

In GitHub open Settings → Pages and set Source to GitHub Actions. Run **Deploy System Design Mastery** under Actions if necessary. Pushes to main redeploy the site.

In Simulator Lab select an LLD problem, authorize sending code to Wandbox and click **Run on Wandbox**. The runner sends the source and tests to wandbox.org for Java 21 compilation and execution. No API key is required. Avoid submitting confidential code. Service availability and limits apply.

The local Node server also supports Docker execution. Install Node.js and Docker with Linux containers, pull `eclipse-temurin:21-jdk-jammy`, and run `node server.js`. Open http://localhost:3000.

The deployment workflow checks bundled Java references and source packaging using JDK 21. Browser progress stays on the current device.
