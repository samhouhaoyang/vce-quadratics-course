# Quadratics Unlocked — Interactive VCE Maths

An interactive, step-by-step web course on **Quadratic Functions** tailored for Australian students progressing toward **VCE Mathematical Methods** (smooth Year 9–10 natural progression, 100% Australian English, zero skipped algebraic steps).

## Features

- **Stage 0 — Foundations Warm-Up (8 Checks)**: Diagnoses and refreshes common algebra/coordinate hurdles (`(-3)^2` vs `-3^2`, substitution, brackets, linear equations, signed factor pairs, surds).
- **Stage 1 — Build Intuition (6 Interactive Labs)**:
  - **Function Machine & Point Tester**: What a function rule is, substituting inputs, testing `LHS = RHS`, and building a table of values.
  - **From Dots to Lines & Parabolas**: Slide point density from `1` to `∞` and inspect first & second differences.
  - **Real-World Sandbox (Aussie Footy Kick)**: Connects initial height ($y$-intercept), peak height (turning point), and landing point ($x$-intercept).
  - **Parabola Playground + Match the Target**: Explore $a, h, k$ and $a, b, c$ with a ghost $y = x^2$ reference and 5 target-matching challenges.
  - **Three Masks of the Same Parabola**: Compare Expanded, Factorised, and Turning Point forms live on one graph.
  - **Geometric Completing the Square**: Visual square-completion area puzzle paired with algebraic steps.
- **Stage 2 — Mathematical Understanding & Calculation (5 Modules)**:
  - Zero-jump step-by-step worked examples with **Why?**, **Micro-steps**, and **Common Trap** toggles + synchronised SVG graphs + guided **Your Turn** faded examples + interactive **Discriminant Explorer** & **Method Decision Map**.
- **Stage 3 — Practice Hub & Tutor Report**:
  - **Spot the Mistake**, **Infinite Procedural Practice** (with smart diagnostic feedback + 3-stage hint ladder), **Interactive Click-to-Plot Sketching**, **VCE Word Problems**, `localStorage` persistence, and **Exportable Printable HTML / Text Progress Report**.
- **Always-Available Formula & VCE Glossary Drawer**.

## Local Development & Testing

```bash
npm install
npm test
npm run dev
```

Build the production static site into `dist/`:

```bash
npm run build
```

## Quick Public Deployment Options

1. **GitHub Pages** (automated via `.github/workflows/deploy.yml`):
   - Push this repository to GitHub with `main` as default branch.
   - In repository **Settings → Pages**, set **Source** to **GitHub Actions**.
   - Every push builds and publishes a public shareable URL.
2. **Netlify Drop**:
   - Run `npm run build`, then drag the `dist/` folder onto [app.netlify.com/drop](https://app.netlify.com/drop).
3. **Vercel**:
   - Run `npx vercel --prod` or import the repository in Vercel (`Build Command: npm run build`, `Output Directory: dist`).
