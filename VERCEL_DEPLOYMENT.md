# Deploying LaptopMatch to Vercel (100% Free)

Your repository is now pre-configured for Vercel.

## Quick Steps:

1. **Export to GitHub**:
   - In AI Studio, click the menu in the top right &rarr; **Export to GitHub** (or download the ZIP and push to a new GitHub repo).

2. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com) and log in with your GitHub account.
   - Click **"Add New..."** &rarr; **"Project"**.
   - Select your `laptopmatch` repository.

3. **Configure Project Settings**:
   - **Framework Preset**: `Vite` (auto-detected).
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

4. **Environment Variables**:
   Under the **Environment Variables** section in the Vercel dashboard, add:
   - `GEMINI_API_KEY`: *(Your Google AI Studio API key)*
   - `NODE_ENV`: `production`

5. **Deploy**:
   - Click **Deploy**. In ~45 seconds, your site will be live at `https://your-project.vercel.app` with free SSL, automatic global CDN caching, and full serverless `/api` support!
