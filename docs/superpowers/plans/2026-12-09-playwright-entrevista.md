# Playwright Java – Entrevista Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Web estática móvil para preparar en 7 días una entrevista de Playwright for Java.

**Architecture:** `index.html` + `styles.css` + `app.js` (lógica: pestañas, progreso, tarjetas) + `content.js` (datos: días, chuleta, preguntas, ejercicios como objetos JS). Sin build. Progreso en `localStorage` con clave `pwEntrevista.v1`.

**Tech Stack:** HTML/CSS/JS vanilla; tests con `@playwright/test` (dev) contra `npx serve`/servidor estático local; Vercel estático.

**Spec:** `docs/superpowers/specs/2026-12-09-playwright-entrevista-design.md`

## Global Constraints
- Texto de interfaz en español; código de ejemplo en Java (Playwright for Java 1.4x, JUnit 5).
- Sin dependencias en tiempo de ejecución; sin build.
- Usable a 360px de ancho sin scroll horizontal de página (solo dentro de `<pre>`).
- Modo oscuro vía `prefers-color-scheme`.

## Review Focus
1. localStorage no disponible o lanza → la app funciona sin guardar progreso (try/catch).
2. Ancho 360px → nada desborda salvo bloques de código con scroll propio.
3. Recargar página → casillas, estado de tarjetas y pestaña activa se conservan.
4. Contenido con `<`/`>` en Java (genéricos) → se ve literal, no se interpreta como HTML.
5. "Reiniciar progreso" → limpia todo y la UI lo refleja sin recargar.

---

### Task 1: Esqueleto, pestañas y progreso
**Files:** Create `index.html`, `styles.css`, `app.js`, `content.js` (mínimo), `tests/app.spec.js`, `package.json`, `playwright.config.js`
**Produces:** `window.CONTENT = { days:[{id,title,goal,topics:[html],tasks:[str]}], cheats:[{title,items:[{label,code}]}], cards:[{id,topic,q,a}], exercises:[{day,title,prompt,solution}] }`; storage helpers `load()`/`save(state)` with state `{tab, done:{taskId:true}, cards:{id:'know'|'review'}}`.
- [ ] Tests: pestañas Plan/Chuleta/Preguntas/Ejercicios cambian vista; marcar tarea persiste tras reload; viewport 360px sin overflow de documento; localStorage roto no rompe la app.
- [ ] Implementar, pasar tests, commit.

### Task 2: Contenido completo
**Files:** Modify `content.js`
- [ ] Tests: 7 días; ≥40 tarjetas con ids únicos; cada día tiene ≥1 ejercicio; todo `code` contiene sintaxis Java (no TS salvo nota día 6).
- [ ] Escribir contenido, pasar tests, commit.

### Task 3: Tarjetas y ejercicios interactivos
**Files:** Modify `app.js`, `styles.css`
- [ ] Tests: tarjeta muestra respuesta al tocar; "La sé"/"Repasar" persisten; filtro "solo repasar"; ejercicio muestra solución al pulsar; genéricos `List<String>` se ven literales; "Reiniciar progreso" limpia.
- [ ] Implementar, pasar tests, commit.

### Task 4: Despliegue
- [ ] Añadir `vercel.json` mínimo (estático), README; subir a GitHub; Raquel importa en Vercel.
