# Agorà APS — web development instructions

## Modern Web Guidance
For HTML, CSS, browser-side JavaScript, accessibility, UX and performance changes, use the official skill in `.agents/skills/modern-web-guidance/SKILL.md` before editing. Source: https://github.com/GoogleChrome/modern-web-guidance (upstream skill revision 2026_12_03-43a3eefc).

- Use the official CLI search and retrieve workflow. To install or update in an agent environment: `npx modern-web-guidance@latest install`. For broad legacy audits: `npx -y modern-web-guidance@latest legacy-scan . --json`; verify findings before changing code. Do not run scans against node_modules or generated assets unnecessarily.
- Browser support: Baseline Widely available by default; newer features require feature detection and a tested accessible fallback. Safari/iOS, Firefox and Chromium must remain usable. Prefer native HTML/CSS and progressive enhancement.
- Preserve the existing visual identity, cinematic book, editorial URLs, canonical metadata, structured data and generated-content workflows. Respect reduced motion, keyboard navigation, visible focus, contrast and semantic HTML. Avoid unnecessary runtime dependencies.
- For performance, establish measurements before/after, prioritize the actual LCP resource, avoid lazy-loading it, reserve image dimensions, limit main-thread work and prevent layout shifts. Target LCP <= 2.5s, INP <= 200ms, CLS <= 0.1 at p75 in field data when available.
- Preserve authentication, authorization, privacy/consent, and separation of public and restricted data. Never treat frontend checks as authorization. No changes to tracking or security headers without testing.
- Edit source assets rather than the generated homepage CSS bundle. Run npm ci, npm run build (includes check and test), then inspect the public-facing routes and mobile/desktop browser behavior. For meaningful UI changes use Chrome DevTools/Lighthouse and keyboard testing; do not claim tests ran unless they actually ran. Work on a separate branch and review regressions before production deployment.
