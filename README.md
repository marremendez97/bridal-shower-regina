# Bridal Shower Regina — invitación digital

Invitación con sobre animado, tarjeta Dress Code y RSVP con comprobante de depósito.
Las confirmaciones llegan a **Google Sheets** y los comprobantes a una carpeta privada de **Google Drive**.
No usa servidores propios ni Vercel: la página vive gratis en **GitHub Pages**.

Los textos se editan en `config.js`.

---

## 1. Google Sheets (una sola vez, ~5 minutos)

Hazlo con la cuenta de Google donde quieres recibir todo (puede ser la de tu mamá).

1. Crea una hoja nueva en [sheets.new](https://sheets.new) y ponle de nombre **Bridal Shower Regina · RSVP**.
2. Menú **Extensiones → Apps Script**.
3. Borra lo que aparece, pega todo el contenido de `google/Code.gs` y guarda (ícono 💾).
4. Arriba, en el selector de funciones, elige **setup** y presiona **▶ Ejecutar**.
   Google pedirá permiso: *Revisar permisos → tu cuenta → Configuración avanzada → Ir a … → Permitir*.
   Esto crea las pestañas **Confirmaciones** y **Resumen**, y la carpeta de Drive **Comprobantes · Bridal Shower Regina**.
5. **Implementar → Nueva implementación** → tipo **Aplicación web**:
   - *Ejecutar como*: **Yo**
   - *Quién tiene acceso*: **Cualquier persona**
   - **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).
6. Pega esa URL en `config.js`, en `sheetsUrl`.

Para que tu mamá lo administre: comparte la hoja con ella (**Compartir → su correo → Editor**) y también la carpeta de comprobantes.

**Cómo se ve:** cada confirmación es una fila con fecha, nombre, si asiste, link **Ver comprobante** y **Estado** (Por validar / Validado / Rechazado, se cambia con el menú de la celda). La pestaña **Resumen** cuenta todo sola.

> Si algún día cambias `Code.gs`, usa **Implementar → Administrar implementaciones → ✏️ → Nueva versión** para que la URL siga siendo la misma.

## 2. Cuenta bancaria
Llena `bank` en `config.js` (banco, tipo, número, a nombre de). El número aparece abajo en la invitación y en el RSVP con botón **Copiar**.

## 3. Publicar en GitHub Pages (gratis)
1. En GitHub, **Settings → General**: cambia el nombre del repositorio a `bridal-shower-regina`.
2. Más abajo, **Danger Zone → Change visibility → Public** (GitHub Pages gratis requiere repositorio público; aquí no hay contraseñas ni datos de invitadas, esos viven en tu Google Sheets).
3. **Settings → Pages** → *Source*: **Deploy from a branch** → *Branch*: **main** / **(root)** → **Save**.
4. En 1–2 minutos queda en **https://marremendez97.github.io/bridal-shower-regina/** — ese es el link para WhatsApp (la carátula muestra el sobre con el sello).

## Privacidad
- Los invitados solo **envían** su confirmación; no pueden ver la hoja ni los comprobantes de nadie.
- La hoja y la carpeta de Drive son privadas de la cuenta dueña y de quien ella comparta.
