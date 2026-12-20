# Amaan Ansari – Portfolio

A static portfolio site (HTML, CSS and JavaScript, no build step).

## Run locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to GitHub Pages
1. On GitHub, create a new **public** repo named `amaan0810.github.io`.
2. Push this folder:
   ```bash
   git init
   git add .
   git commit -m "Portfolio site"
   git branch -M main
   git remote add origin https://github.com/amaan0810/amaan0810.github.io.git
   git push -u origin main
   ```
3. In the repo, go to **Settings → Pages**, set **Source** to "Deploy from a branch", branch `main`, folder `/ (root)`, and save.
4. After 1–2 minutes the site is live at **https://amaan0810.github.io**.

## Updating
- Text: edit `index.html`.
- Resume button: removed for now. To add it back, put the PDF in `assets/` and add a link in the nav in `index.html`.
- Colours: change the variables at the top of `style.css`.
