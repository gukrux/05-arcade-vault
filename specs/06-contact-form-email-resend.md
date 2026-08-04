# SPEC 06 — Envío real del formulario de contacto con Resend

> **Estado:** Implementado
> **Depende de:** SPEC 05
> **Fecha:** 2026-08-03
> **Objetivo:** Reemplazar el submit simulado del formulario de `/acerca-de` por un envío real de correo al equipo vía Resend, con estados de carga y error en el panel terminal.

## Por qué existe esta spec

SPEC 05 portó `about.jsx` completo y dejó explícitamente fuera de alcance el envío real:
*"Envío real del formulario (email/backend). El submit sigue siendo simulado, sin red ni
persistencia — mismo criterio que la actividad seed de Home: seam explícito, no
implementado."* Hoy `ContactForm.tsx` hace `setSent(name.trim())` y nada más — el
usuario ve el panel `terminal-success` por un mensaje que nunca salió del navegador.

Esta spec cierra ese seam: conecta el formulario a Resend sin tocar el diseño ya
aprobado del template (`references/templates/home-about/about.jsx`).

## Alcance

**Incluye:**

- `lib/contact/types.ts` — `ContactPayload`, `ContactMailer`, `ContactResult`.
- `lib/contact/resend-mailer.ts` — implementación de `ContactMailer` con el SDK oficial
  `resend`.
- `lib/contact/index.ts` — el mail seam, mismo comentario y forma que
  `lib/scores/index.ts:4-11`.
- `lib/contact/validation.ts` — validación server-side pura: campos no vacíos, límites
  de longitud (nombre ≤ 80, email ≤ 160, mensaje ≤ 2000) y formato de email.
- `lib/contact/rate-limit.ts` — ventana deslizante de 1 hora en un `Map` en memoria.
- `lib/contact/actions.ts` — Server Action (`"use server"`) que orquesta validación →
  rate limit → honeypot → mailer.
- `components/about/ContactForm.tsx` — invoca la action con `useTransition`, agrega
  estados `pending` y `error` sin cambiar los inputs controlados existentes.
- `app/styles/about.css` — variante `.terminal-success.is-error` y clases
  `.term-body .fail` / `.term-body .error`.
- `app/styles/theme.css` — token `--red` (promueve el `#ff5f56` ya hardcodeado en
  `.term-bar .dot.r`).
- `.env.example` — documenta las cuatro variables nuevas.
- `package.json` — dependencia de producción `resend`.

**Fuera de alcance (para specs futuras):**

- Correo de acuse de recibo al visitante — solo se notifica al equipo.
- Persistir el mensaje en base de datos o `localStorage`.
- CAPTCHA / Turnstile / hCaptcha.
- Rate limit distribuido (Redis/Upstash) — el `Map` en memoria es mitigación, no
  garantía.
- Plantilla HTML del correo con React Email — el cuerpo va en texto plano.
- Cambiar el diseño de la página: hero, highlights, divider y grid de contacto quedan
  intactos.

## Modelo de datos

```ts
// lib/contact/types.ts
export interface ContactPayload {
  name: string;
  email: string;
  message: string;
  /** Honeypot. Must be empty — bots fill it, humans never see it. */
  website: string;
}

export type ContactResult =
  | { status: "sent" }
  | { status: "invalid"; message: string }
  | { status: "rate-limited"; message: string }
  | { status: "failed"; message: string };

export interface ContactMailer {
  send(payload: ContactPayload): Promise<ContactResult>;
}
```

No hay persistencia ni tipos compartidos con otras pantallas. `ContactResult` es un
union discriminado para que `ContactForm` decida qué panel renderizar sin adivinar.

**Variables de entorno**

| Variable | Uso |
| --- | --- |
| `RESEND_API_KEY` | Clave de la API. Solo servidor, nunca `NEXT_PUBLIC_`. |
| `CONTACT_FROM_EMAIL` | Remitente del dominio verificado, ej. `Arcade Vault <contacto@dominio.com>`. |
| `CONTACT_TO_EMAIL` | Buzón del equipo que recibe los mensajes. |
| `CONTACT_RATE_LIMIT_PER_HOUR` | Opcional, default `5`. |

`.env*` ya está en `.gitignore` — se commitea únicamente `.env.example`.

## Plan de implementación

1. Instalar `resend` y crear `.env.example` con las cuatro variables documentadas.
   Test manual: `npm run build` pasa; la app no cambia de comportamiento.

2. Crear `lib/contact/types.ts` con los tipos de arriba, sin lógica.

3. Crear `lib/contact/validation.ts`:
   `validateContactPayload(input: unknown): ContactResult | ContactPayload`. Recorta
   espacios, exige los tres campos no vacíos, aplica los límites de longitud y un
   chequeo de formato de email. Función pura, sin I/O.
   Test manual: se puede importar y probar en aislado (aún no está conectada).

4. Crear `lib/contact/rate-limit.ts`: `checkRateLimit(key: string): boolean` sobre un
   `Map<string, number[]>` con ventana de 1 hora y purga de entradas vencidas en cada
   llamada. Comentario explícito de que se reinicia en cada deploy y no cubre múltiples
   instancias.

5. Crear `lib/contact/resend-mailer.ts`: implementa `ContactMailer`. Lee las env vars,
   construye `subject` (`Contacto ARCADE VAULT: {name}`) y cuerpo de texto plano,
   setea `replyTo` al email del visitante. Mapea el `error` del SDK a
   `{ status: "failed" }` y loguea el detalle en el servidor. Si falta
   `RESEND_API_KEY` o `CONTACT_TO_EMAIL`, devuelve `failed` con log claro — no explota.

6. Crear `lib/contact/index.ts` con el seam:
   ```ts
   /**
    * THE MAIL SEAM.
    *
    * The contact form sends through this one binding, so swapping providers is a
    * single-line change here — implement ContactMailer against another service
    * and swap the export. Nothing else in the app needs to know.
    */
   export const contactMailer: ContactMailer = resendMailer;
   ```

7. Crear `lib/contact/actions.ts` con `"use server"` al tope.
   `sendContactMessage(payload)`: valida → si el honeypot `website` trae contenido
   devuelve `{ status: "sent" }` sin enviar nada → chequea rate limit contra la IP de
   `headers()` → delega en `contactMailer.send()`.
   Test manual: `npm run build` pasa (aún no está conectada a la UI).

8. Actualizar `app/styles/theme.css` (token `--red: #ff5f56`) y `app/styles/about.css`
   (variante `.terminal-success.is-error`, `.term-body .fail` / `.term-body .error`,
   espejo exacto de las reglas `.dim` / `.success` existentes en `about.css:63-75`).
   Test manual: las pantallas existentes no cambian visualmente.

9. Actualizar `components/about/ContactForm.tsx`: conserva los inputs controlados y la
   validación de vacíos con shake existente (sin red). Agrega input honeypot oculto,
   `useTransition` para `pending`, y llama a la action en el `onSubmit`. Tres renders
   posibles: formulario, `terminal-success`, `terminal-success.is-error`. Mientras
   `pending`, el botón queda deshabilitado con texto `▶ TRANSMITIENDO…`.
   Test manual: envío exitoso y envío fallido (con clave inválida) muestran cada uno su
   panel correspondiente.

10. Verificación final: envío exitoso real, envío fallido, campos vacíos, rate limit al
    sexto envío, honeypot, `/acerca-de` legible sin JavaScript, `npm run build` y
    `npm run lint` sin warnings nuevos.

## Criterios de aceptación

- [x] Con las env vars configuradas, enviar el formulario con datos válidos entrega un
      correo real a `CONTACT_TO_EMAIL`, con el nombre y mensaje del visitante y
      `replyTo` a su dirección.
- [x] Durante el envío el botón queda deshabilitado y muestra `▶ TRANSMITIENDO…`.
- [x] Un envío exitoso muestra el panel `terminal-success` existente, sin cambios de
      diseño.
- [x] Un envío fallido muestra `terminal-success.is-error` con línea `[FAIL]` y botón
      REINTENTAR, y conserva lo que el usuario escribió.
- [x] Enviar con algún campo vacío dispara el shake sin hacer ninguna petición de red
      (regresión de SPEC 05).
- [x] Una petición POST directa a la Server Action con campos vacíos o sobre-largos es
      rechazada sin enviar correo.
- [x] Con el honeypot `website` lleno, no se envía correo y la UI muestra éxito.
- [x] Superado el límite por hora desde una IP, se devuelve `rate-limited` y no se
      envía correo.
- [x] `RESEND_API_KEY` no aparece en ningún bundle de cliente.
- [x] Sin las env vars configuradas, `npm run build` pasa y el formulario muestra el
      panel de error en vez de romper la página.
- [x] `npm run build` y `npm run lint` pasan sin warnings nuevos.
- [x] Todo el copy de UI nueva está en español; identificadores y comentarios en
      inglés.

## Decisiones tomadas y descartadas

- **Sí:** Server Action en vez de Route Handler. No expone endpoint HTTP público y la
  API key nunca llega al cliente. El proyecto no tiene `app/api/` y esta feature no
  justifica crearlo.
- **Sí:** invocar la action desde el `onSubmit` con `useTransition`, manteniendo los
  inputs controlados actuales. Preserva la validación instantánea con shake de SPEC 05
  y el diff es mínimo. Tradeoff aceptado: se pierde el progressive enhancement de
  `<form action={...}>` con campos no controlados; el formulario no envía sin
  JavaScript. SPEC 05 solo exige que `/acerca-de` sea legible sin JS, no funcional, y
  eso se mantiene.
- **Sí:** revalidar todo en el servidor. Los docs de Next 16
  (`node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md`)
  advierten que las Server Functions son alcanzables por POST directo — la validación
  del cliente no protege nada.
- **No:** mantener la decisión de SPEC 05 de no validar formato de email. Ahí no
  existía servidor; ahora un email inválido quema una llamada a Resend y produce un
  `replyTo` inservible.
- **Sí:** seam `ContactMailer`, siguiendo la convención ya establecida en
  `lib/scores/index.ts`.
- **Sí:** SDK oficial `resend` sobre `fetch` manual. Los tipos y el manejo de errores
  vienen resueltos; una dependencia de producción es costo razonable.
- **No:** correo de acuse al visitante. Duplica la superficie de fallo y obliga a
  decidir qué pasa si el segundo envío falla. Si se quiere, va en su propia spec.
- **No:** CAPTCHA. Honeypot + rate limit + límites de longitud cubren el abuso básico
  sin fricción.
- **Sí:** promover `#ff5f56` a token `--red` en `theme.css`. El literal ya vive
  hardcodeado en `.term-bar .dot.r`; el estado de error es el segundo consumidor y
  justifica el token.
- **No:** plantilla HTML con React Email. Texto plano basta para una notificación
  interna.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| `RESEND_API_KEY` filtrada al bundle del cliente | Se lee únicamente dentro de `lib/contact/resend-mailer.ts`, importado solo desde el archivo `"use server"`. Criterio de aceptación explícito lo verifica. |
| Resend rechaza el `from` por dominio no verificado | El valor vive en `CONTACT_FROM_EMAIL`; el mailer loguea el error de Resend y la UI muestra `[FAIL]` en vez de romperse. |
| Rate limit en memoria se reinicia en cada deploy y no cubre múltiples instancias | Documentado en el código y en la spec como mitigación, no garantía. Rate limit distribuido queda fuera de alcance. |
| `npm run build` falla en CI sin env vars configuradas | Las env vars se leen en tiempo de ejecución dentro de la función, nunca en el módulo. Criterio de aceptación explícito. |
| El estado de error rompe el criterio de SPEC 05 sobre el shake | El paso 9 conserva la validación de vacíos en cliente antes de tocar la red; criterio de aceptación de regresión explícito. |

## Qué **no** está en esta spec

- Correo de acuse de recibo al visitante.
- Persistencia del mensaje en base de datos o `localStorage`.
- CAPTCHA / Turnstile / hCaptcha.
- Rate limit distribuido.
- Plantilla HTML del correo.

Cada una, si se implementa, va en su propia spec.
