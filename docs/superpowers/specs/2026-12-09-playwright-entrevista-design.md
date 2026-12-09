# Diseño: Playwright Java – Entrevista en 7 días

## Intención
Raquel tiene una entrevista de QA con Playwright en una semana. Necesita prepararla sobre todo desde el móvil. Base: QA manual, ha escrito tests, conoce Java.

## Objetivos
- Explicar y escribir tests de Playwright for Java con soltura.
- Responder con seguridad las preguntas típicas de entrevista.

## No objetivos
- Enseñar Java o testing desde cero.
- Cuentas de usuario, backend.

## Anti-objetivos
- Demasiado largo para leer en el móvil.
- Código ilegible en pantalla estrecha.

## Restricciones
- Todo el código en Java (Playwright for Java + JUnit 5 + Maven). Una nota breve sobre el runner de TypeScript (día 6).
- Idioma de la interfaz: español.
- Desplegado en Vercel desde un repositorio nuevo de su GitHub (igel1980-lab).

## Enfoques considerados
1. **Web estática HTML/CSS/JS sin build** — elegida: rápida, fácil de cambiar, progreso en localStorage.
2. Next.js — descartado: sobredimensionado, no hace falta servidor.
3. Artefacto en Claude — descartado: pidió Vercel.

## Contenido
1. Plan de 7 días con casillas de progreso: ① arquitectura y diferencias con Selenium; ② localizadores y auto-waiting; ③ aserciones y acciones; ④ Page Object Model con JUnit 5; ⑤ contextos, auth, API testing, mocks de red; ⑥ paralelismo, trace viewer, CI, informes + runner TS; ⑦ simulacro.
2. Chuleta Java por temas, fragmentos copiables.
3. ~40 tarjetas de preguntas: pregunta → respuesta modelo → "la sé / repasar"; progreso guardado.
4. Mini-ejercicios diarios con solución oculta.

## Aspecto (decisión del constructor)
Limpio, modo oscuro automático, pestañas abajo tipo app, código con scroll horizontal.
