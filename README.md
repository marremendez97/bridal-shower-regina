# Bridal Shower Regina — invitación digital

Invitación interactiva (sobre que se abre) con RSVP y carga de comprobante de depósito.

- `index.html` — la invitación que se comparte por WhatsApp.
- `admin.html` — panel privado para las organizadoras (confirmaciones y comprobantes en tiempo real).
- `config.js` — **todos los datos editables**: textos, cuenta bancaria y conexión a Supabase.
- `supabase/setup.sql` — crea la base de datos y los permisos.

## Puesta en marcha (una sola vez)

### 1. Supabase (base de datos privada)
1. Entra a tu proyecto en supabase.com (o crea uno gratis).
2. **SQL Editor → New query**: pega el contenido de `supabase/setup.sql`.
   Antes de correrlo, cambia `claudia@ejemplo.com` y `paula@ejemplo.com` por los correos reales de las organizadoras. Luego **Run**.
3. **Authentication → Users → Add user → Create new user**: crea un usuario (correo + contraseña) para cada organizadora, con los mismos correos del paso 2. Marca *Auto Confirm User*.
4. **Authentication → Sign In / Providers**: desactiva *Allow new users to sign up* (nadie más podrá crear cuenta).
5. **Project Settings → API**: copia la *Project URL* y la *anon public key* en `config.js` (`supabaseUrl` y `supabaseAnonKey`).
   ⚠️ Nunca pongas la *service_role key* en este proyecto.

### 2. Cuenta bancaria
Llena `bank` en `config.js` (banco, tipo, número, a nombre de, monto).

### 3. Publicar en Vercel
1. vercel.com → **Add New → Project** → importa este repositorio de GitHub.
2. En **Project Name** escribe `bridal-shower-regina`. Framework: **Other**. Sin comando de build. **Deploy**.
3. Comparte por WhatsApp el link: `https://bridal-shower-regina.vercel.app` (si ese nombre estuviera ocupado, Vercel te sugiere uno parecido).
   El panel queda en `https://…vercel.app/admin.html`.

## Seguridad
- Los invitados solo pueden **enviar** su confirmación y **subir** su comprobante; no pueden ver las de nadie más.
- Solo los correos en la tabla `organizers` que además tengan usuario pueden ver, validar o rechazar.
- Los comprobantes se guardan en un bucket privado; el panel los muestra con enlaces temporales de 1 hora.
