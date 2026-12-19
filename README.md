# mrsharma144.github.io

Personal site of Prateek Sharma, Software Engineer.

```sh
npm install
npm run dev
```

Then open http://localhost:8081.

- `src/data/portfolio.ts`: all page text
- `src/lib/stack.ts`: the 3D request stack in the opening (plain WebGL, no libraries)
- `src/components/`, `src/App.tsx`, `src/index.css`: sections and styles
- `index.html`: title, description, link preview, and structured data

Every push to `main` builds the site and publishes it through `.github/workflows/deploy.yml`.
