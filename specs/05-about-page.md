# SPEC 05 — Página About (Acerca de)

> **Estado:** Implementado
> **Depende de:** SPEC 04
> **Fecha:** 2026-07-31
> **Objetivo:** Portar `references/templates/home-about/about.jsx` a `/acerca-de` — misión, highlights y formulario de contacto simulado — y agregar el link "Acerca de" al nav.

## Por qué existe esta spec

SPEC 04 portó `home.jsx` a `/` pero dejó `about.jsx` explícitamente fuera de
alcance. El nav actual (`components/layout/Nav.tsx`) ya tiene cuatro
posiciones (`Inicio`, `Biblioteca`, `Salón de la Fama`, botón de auth) pero le
falta la quinta que trae el prototipo: `Acerca de`.

`references/templates/home-about/about.jsx` ya resuelve el diseño: un hero de
misión con tres highlights, y un bloque de contacto de dos columnas con un
formulario que, al enviarse, se reemplaza por un panel de éxito estilo
terminal. El CSS que necesita ya está en
`references/templates/home-about/styles.css` (líneas 1073–1146), escrito
contra los mismos tokens que ya usa la app.

## Alcance

**Incluye:**

- `app/acerca-de/page.tsx` — Server Component con `metadata` propio, renderiza
  `<RevealObserver />` + `<AboutScreen />`.
- `components/about/AboutScreen.tsx` — Server Component con las dos
  secciones: `.about-hero` (misión + 3 highlights) y `.about-contact` (intro +
  `ContactForm`), separadas por `.about-divider`.
- `components/about/ContactForm.tsx` — Client Component (`"use client"`):
  estado del form, validación de campos no vacíos con shake, y panel de éxito
  estilo terminal al enviar.
- `components/about/HighlightIcon.tsx` — Server Component, los 3 íconos SVG
  (`HEART`, `BROWSER`, `PLANT`), mismo patrón que `FeatureIcon.tsx`.
- `app/styles/about.css` — porta las reglas `about-hero`, `highlight-row`,
  `about-divider`, `contact-grid`, `contact-form`, `terminal-success`
  (`styles.css:1073–1146`), registrado en `globals.css` después de
  `home.css`.
- `Nav.tsx` gana el link "Acerca de" → `/acerca-de` en la barra desktop y en
  el panel mobile, con su propio predicado `aboutActive`.
- Reuso de `RevealObserver` (ya genérico) para las animaciones `.reveal` de
  esta página.

**Fuera de alcance (para specs futuras):**

- Envío real del formulario (email/backend). El submit sigue siendo
  simulado, sin red ni persistencia — mismo criterio que la actividad seed de
  Home: seam explícito, no implementado.
- Persistir el mensaje en `localStorage` o cualquier storage.
- Validación de formato de email más allá de la nativa del navegador
  (`type="email"`).
- FAQ y pricing — ya viven en Home, no se tocan.

## Modelo de datos

Esta spec no introduce estructuras de datos nuevas. El `ContactForm` solo
maneja estado local de React (`name`, `email`, `msg`, `sent`, `shake`) — no
hay persistencia, ni tipos compartidos, ni seam de backend que declarar (a
diferencia de `lib/home/activity.ts` en spec 04). El copy de la misión, los 3
highlights y los 3 tips de contacto quedan como literales dentro de
`AboutScreen.tsx`, igual que las feature cards de Home.

## Plan de implementación

1. Crear `app/styles/about.css` con las reglas portadas (`about-hero`,
   `highlight-row`, `about-divider`, `contact-grid`, `contact-form`,
   `terminal-success`) y registrarlo en `globals.css` justo después de
   `home.css`. No redeclarar `.field` — ya existe en `auth.css` y se reusa tal
   cual para label/input; `about.css` solo porta `.contact-form textarea`
   (scopeada) y las reglas de contenedor.
   Test manual: `npm run build` pasa y ninguna pantalla existente cambia
   visualmente.

2. Crear `components/about/HighlightIcon.tsx` (Server Component) con los 3
   íconos SVG `HEART` / `BROWSER` / `PLANT`, mismo patrón `currentColor` que
   `FeatureIcon.tsx`.

3. Crear `components/about/ContactForm.tsx` (`"use client"`): estado
   `{ name, email, msg }`, `sent`, `shake`. `onSubmit` valida que los 3 campos
   no estén vacíos (si fallan, dispara el shake por 400ms); al enviar con
   éxito muestra el panel `terminal-success` con botón "ENVIAR OTRO MENSAJE"
   que resetea el estado.
   Test manual: el componente compila aislado (aún no está enrutado).

4. Crear `components/about/AboutScreen.tsx` (Server Component): `.about-hero`
   (kicker, título, párrafo de misión, `highlight-row` con los 3 highlights),
   `.about-divider` (24 spans `reveal`), `.about-contact` (`contact-grid`:
   intro + tips + `<ContactForm />`).
   Test manual: `npm run build` pasa (aún no enrutado).

5. Crear `app/acerca-de/page.tsx`: `metadata` (`title: "Acerca de"`,
   `description`), renderiza `<RevealObserver />` + `<AboutScreen />`.
   Test manual: `/acerca-de` renderiza la página completa y las secciones
   `.reveal` aparecen al hacer scroll.

6. Actualizar `Nav.tsx`: agregar `aboutActive = pathname === "/acerca-de"` y
   el link "Acerca de" → `/acerca-de` en la barra desktop (después de "Salón
   de la Fama") y en el panel mobile (después de "Salón de la Fama", antes de
   "Iniciar Sesión"/"Cuenta").
   Test manual: cada ruta enciende exactamente un link del nav; `/acerca-de`
   enciende "Acerca de".

7. Verificación final: con JavaScript deshabilitado, `/acerca-de` es
   completamente legible (sin secciones ocultas por `.reveal`); `npm run
   build` y `npm run lint` pasan sin warnings nuevos.

## Criterios de aceptación

- [x] `/acerca-de` renderiza el hero de misión, los 3 highlights (`HEART`,
      `BROWSER`, `PLANT`) y el bloque de contacto.
- [x] El nav muestra cinco ítems — `Inicio`, `Biblioteca`, `Salón de la Fama`,
      `Acerca de`, más el botón de auth — y exactamente un link lleva
      `.active` en cada una de `/`, `/biblioteca`, `/salon` y `/acerca-de`.
- [x] El link "Acerca de" está presente tanto en la barra desktop como en el
      panel mobile.
- [x] Enviar el formulario con algún campo vacío dispara la animación de
      shake y no muestra el panel de éxito.
- [x] Enviar el formulario con los 3 campos completos reemplaza el form por
      el panel `terminal-success`, mostrando el nombre en mayúsculas dentro
      del mensaje.
- [x] El botón "ENVIAR OTRO MENSAJE" del panel de éxito vuelve a mostrar el
      formulario vacío.
- [x] Con JavaScript deshabilitado, `/acerca-de` es completamente legible
      (ninguna sección queda oculta por `.reveal`).
- [x] `npm run build` y `npm run lint` pasan sin warnings nuevos.
- [x] Todo el copy de UI nueva está en español; identificadores y
      comentarios en inglés.

## Decisiones tomadas y descartadas

- **Sí:** ruta `/acerca-de`, en español. Consistente con `/biblioteca`,
  `/salon`, `/acceso`, `/juegos`.
- **No:** `/about`. Rompería la convención de rutas en español ya
  establecida.
- **Sí:** `AboutScreen` es Server Component; solo `ContactForm` es Client
  Component. El resto de la página (misión, highlights, intro de contacto)
  es estático — igual criterio que spec 04 con `HomeScreen`/`RevealObserver`.
- **No:** portar `about.jsx` completo como un solo `"use client"`. Enviaría
  misión e highlights al bundle del cliente sin necesidad, solo el form
  tiene estado.
- **Sí:** reusar `RevealObserver` tal cual, sin duplicarlo. Ya es genérico
  (setea/limpia `data-reveal` en `<html>`) y las reglas `.reveal` de
  `home.css` no están scopeadas a Home.
- **Sí:** el formulario queda simulado — sin request real, sin persistencia.
  Mismo criterio que la actividad seed de Home: es un seam explícito para un
  backend futuro, no una limitación oculta.
- **No:** guardar el mensaje en `localStorage`. No aplica el mismo criterio
  que las guest scores — un mensaje de contacto sin backend real no tiene
  valor persistiéndolo solo local.
- **No:** validación de email con regex propia. El navegador ya valida
  `type="email"`; agregar una regex duplicaría esa garantía sin necesidad
  real en esta spec.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Redeclarar `.field` en `about.css` duplicaría reglas ya definidas en `auth.css` y podría generar inconsistencias de estilo entre Auth y About | `about.css` reusa el `.field` existente de `auth.css` para label/input; solo porta `.contact-form textarea` (scopeada) y las reglas de contenedor (`contact-form`, `terminal-success`, etc.) |
| Un visitante sin JavaScript ve las secciones `.reveal` de About ocultas si `RevealObserver` no se monta en la nueva ruta | `RevealObserver` se agrega explícitamente en `app/acerca-de/page.tsx`, igual que en `app/page.tsx` |
| El link "Acerca de" queda mal posicionado o sin predicado `active`, dejando dos links encendidos a la vez en `/acerca-de` | Paso 6 agrega `aboutActive` como predicado independiente (`pathname === "/acerca-de"`), sin solaparse con `libraryActive` o `hallActive` |

## Qué **no** está en esta spec

- Envío real del formulario (email/backend).
- Persistencia del mensaje en `localStorage` o cualquier storage.
- FAQ y pricing (ya viven en Home).

Cada una, si se implementa, va en su propia spec.
