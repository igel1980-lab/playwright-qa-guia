# Playwright Java · Entrevista en 7 días

Web estática (HTML/CSS/JS, sin build) para preparar una entrevista de QA con Playwright for Java desde el móvil.

- `content.js`: todo el contenido (días, chuleta, preguntas, ejercicios). Para añadir una pregunta, añade un objeto a `cards`.
- `app.js`: lógica (pestañas, progreso en localStorage).
- Despliegue: importar el repositorio en Vercel, sin configuración extra (ver `vercel.json`).

## Tests

```bash
npm install
npx playwright install chromium
npm test
```
