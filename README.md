# SON INDIA — Son Fabrication

Official static website and interactive FRP fishing boat catalogue for **SON INDIA (Son Fabrication)**, Vengambakkam, Tamil Nadu.

- **Phone & WhatsApp:** `+91 98412 19733`
- **Address:** No. 74, SH 49, Vengambakkam, Tamil Nadu 603102, India.

## Repository Structure

```text
.
├── index.html
├── styles.css
├── data.js
├── app.js
├── favicon.svg
├── .nojekyll
├── .gitignore
├── .github/workflows/deploy-pages.yml
└── images/
    ├── og-cover.jpg
    ├── fish-farm-seeding/
    ├── g5plus/
    ├── gk4/
    ├── long-shaft-31ft/
    ├── long-shaft-33ft/
    ├── outlet/
    ├── raw-materials/
    ├── speed-28ft/
    ├── speed-30ft/
    ├── speed-32ft/
    └── speed-36ft/
```

## Deploy to GitHub Pages

### Option 1: Using GitHub Desktop
1. Open **GitHub Desktop** → **File → Add local repository** → choose `C:\Users\Z\Desktop\son fabrications`.
2. Click **Publish repository** to push the `main` branch to GitHub.
3. Open the repository on GitHub → **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **GitHub Actions** (or **Deploy from a branch** → `main` / `/(root)`).
5. Your site will be published at `https://<your-username>.github.io/<repo-name>/`.

### Option 2: Using Git CLI
```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
