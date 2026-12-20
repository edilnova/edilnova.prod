# Correo con Gmail OAuth: producción

## Alcance y estado

El formulario de garantía utiliza `/api/garantias` desde `/garantias` y `/test/api/garantias` desde `/test/garantias`, con acciones Turnstile `warranty_prod` y `warranty_test`. Reutiliza todas las variables existentes y el interruptor `TEST_COLLABORATORS_ENABLED`: no requiere configurar credenciales adicionales. El correo tiene asunto fijo «Solicitud de garantia», se entrega al destinatario configurado y no confirma cobertura. Los contadores de intentos son compartidos entre formularios; los registros de solicitudes son independientes. No se almacenan los datos personales del formulario en Redis ni en el navegador.

El área profesional está preparada para `/area-profesional`, `/empresas` y `/colaboradores`. El formulario público utiliza `/api/colaboradores`. Las versiones `/test` se conservan para verificación, sin indexar; su formulario utiliza `/test/api/colaboradores`. Los dos endpoints verifican su propia página de origen y usan registros Redis separados (`prod:` y `test:`). Los contactos comerciales existentes mantienen su funcionamiento.

Las variables **`TEST_COLLABORATORS_ENABLED` y `TEST_FORM_ORIGIN` conservan sus nombres heredados**, por compatibilidad con la configuración de Vercel. Se aplican también al formulario de producción. Mantenga `TEST_COLLABORATORS_ENABLED=false` hasta terminar las credenciales y protecciones; el cambio de rutas no activa el envío. La autorización y las variables las está configurando el usuario por separado.

**El envío está desactivado por defecto.** Hasta completar la configuración, se muestra un aviso y el botón permanece deshabilitado. No se simula una recepción. Las pruebas usan proveedores simulados y no envían correos reales.

OAuth autoriza una vez a la cuenta Gmail de EDILNOVA. Los visitantes no inician sesión en Google. No se pide una contraseña de Gmail ni una contraseña de aplicación. El único permiso solicitado es `https://www.googleapis.com/auth/gmail.send`, que permite enviar sin conceder lectura del buzón. [Permisos de Gmail](https://developers.google.com/workspace/gmail/api/auth/scopes).

## 1. Preparar Google y Gmail

1. Inicie sesión en [Google Cloud Console](https://console.cloud.google.com/) con la cuenta responsable y cree un proyecto dedicado a este formulario.
2. En la biblioteca de APIs, habilite **Gmail API**.
3. En **Google Auth Platform** configure la aplicación: nombre, correo de asistencia y contacto del desarrollador. Para una cuenta personal `@gmail.com`, la audiencia será externa.
4. En acceso a datos, seleccione únicamente `https://www.googleapis.com/auth/gmail.send`. No añada lectura, modificación del buzón ni acceso completo a Gmail.
5. Si está en estado de pruebas, añada la cuenta Gmail remitente como usuario de prueba.
6. Cree un **cliente OAuth de tipo Aplicación web** y registre exactamente esta URI de redirección:

   `http://127.0.0.1:53682/oauth/callback`

   No es un callback público de Vercel: solo se abre temporalmente en su equipo. No necesita autorizar JavaScript del navegador para este flujo.
7. Guarde de forma privada el ID y el secreto del cliente. No los envíe por chat ni los incluya en Git. Es recomendable proteger la cuenta Google con verificación en dos pasos.

### Evitar que la autorización caduque semanalmente

Google indica que los refresh tokens de aplicaciones externas en estado **Testing** caducan a los siete días cuando se solicitan permisos como Gmail. Para una autorización duradera, configure el estado de publicación adecuado en Google y repita la autorización después de cambiarlo. El estado de la aplicación OAuth no cambia ni publica las páginas de EDILNOVA.

Google puede solicitar verificación según el uso y la distribución de la aplicación. Este flujo está destinado a autorizar solo la cuenta remitente, no a ofrecer inicio de sesión a visitantes. Siga los requisitos que indique la consola; no amplíe los permisos para resolver advertencias. [Caducidad de tokens](https://developers.google.com/identity/protocols/oauth2#expiration), [autorización de servidor](https://developers.google.com/identity/protocols/oauth2/web-server).

## 2. Obtener el refresh token desde su equipo

En `D:\edilnova\edilnova_prod`, cree el archivo **`.env.oauth.local`**:

```dotenv
GMAIL_CLIENT_ID=ID_DEL_CLIENTE
GMAIL_CLIENT_SECRET=SECRETO_DEL_CLIENTE
```

Este archivo y el archivo de salida están excluidos por `.gitignore`. No use `public/`, capturas de pantalla ni archivos compartidos para guardar credenciales.

Ejecute desde esa carpeta:

```powershell
npm run gmail:authorize
```

El asistente muestra un enlace de Google. Ábralo, elija la cuenta Gmail que enviará los mensajes y revise que se solicita únicamente permiso de envío. Complete personalmente la autorización.

El asistente verifica `state` y PKCE, escucha solo en `127.0.0.1`, vence a los diez minutos y se cierra después de recibir la autorización. El token se escribe en **`.env.gmail-token.local`**, sin imprimirlo en la terminal. No sobrescribe un token existente.

Copie el valor de `GMAIL_REFRESH_TOKEN` a Vercel sin las comillas externas. Tras guardarlo de forma segura, retire los archivos locales con credenciales. En Windows, compruebe también que la carpeta no se comparte ni sincroniza con terceros: los permisos de archivo de Node no sustituyen las ACL de Windows.

Para repetir el proceso, retire de forma segura el archivo de salida anterior y vuelva a ejecutar el asistente. Si Google revoca el acceso, cambian las credenciales o caduca el token, será necesario autorizar de nuevo.

## 3. Activar la protección contra abuso

### Cloudflare Turnstile

1. Cree un widget en [Cloudflare Turnstile](https://dash.cloudflare.com/), en modo administrado.
2. Autorice solo los nombres de host que controla, por ejemplo `edilnova.uy`. Para probar con otro dominio de Vercel, autorice expresamente ese host.
3. Copie la **site key** y la **secret key**. Solo la primera es pública.

La función verifica el token con Cloudflare, el hostname, la acción `collaborator_prod` (o `collaborator_test` para `/test`) y el identificador de solicitud. No acepte cualquier hostname ni retire la validación del servidor. [Validación oficial](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).

### Redis compartido (Upstash)

1. Cree una base Redis en Upstash, preferentemente dedicada a esta integración.
2. Obtenga la URL REST y el token REST **con permiso de escritura**. El limitador necesita operaciones atómicas `EVAL`, `GET` y `SET`.
3. Genere con un gestor de contraseñas un secreto aleatorio de al menos 32 caracteres para `FORM_HASH_SECRET`.

Redis es obligatorio: una variable en memoria no proporciona límites fiables entre funciones serverless. Si falla, no se envía el correo. Se guardan contadores, identificadores y huellas HMAC, no los campos del formulario ni direcciones IP en claro. Los registros expiran: IP a una hora, comprobaciones de token a diez minutos y estado de envío y contador global a 24 horas.

Límites iniciales: **5 intentos por IP por hora y 50 intentos globales por 24 horas**. Los intentos fallidos también cuentan. Son límites conservadores; cambiar estos valores requiere revisar el código del servidor. Consulte las condiciones y costos vigentes de los proveedores antes de activar sus cuentas.

## 4. Variables en Vercel

En el proyecto de EDILNOVA: **Settings → Environment Variables**. No ponga secretos en `vercel.json`, Git, el código React ni variables con prefijo `VITE_`.

| Variable | Valor |
| --- | --- |
| `TEST_COLLABORATORS_ENABLED` | `true` solo al completar todos los pasos |
| `TEST_FORM_ORIGIN` | `https://edilnova.uy`, sin barra final ni `/test` |
| `GMAIL_CLIENT_ID` | ID del cliente OAuth de Google |
| `GMAIL_CLIENT_SECRET` | Secreto de ese cliente |
| `GMAIL_REFRESH_TOKEN` | Token obtenido con el asistente local |
| `GMAIL_SENDER` | Dirección de la misma cuenta Gmail autorizada |
| `GMAIL_RECIPIENT` | Correo fijo de EDILNOVA que recibirá las presentaciones; puede ser la misma cuenta |
| `TURNSTILE_SITE_KEY` | Clave pública del widget |
| `TURNSTILE_SECRET_KEY` | Clave privada del widget |
| `UPSTASH_REDIS_REST_URL` | URL HTTPS REST de la base, sin ruta, usuario ni contraseña en la URL |
| `UPSTASH_REDIS_REST_TOKEN` | Token REST privado con escritura |
| `FORM_HASH_SECRET` | Secreto aleatorio de al menos 32 caracteres |

Marque como sensibles las variables privadas si su interfaz de Vercel ofrece esa opción. Restrinja el acceso al proyecto.

**Ámbito de las variables:** si se usa `https://edilnova.uy/test`, las variables deben existir en el entorno Production de Vercel, porque esa ruta pertenece a ese despliegue. Esto no traslada el formulario al sitio principal: el formulario público usa `/colaboradores` y `/api/colaboradores`; `/test` conserva su circuito separado. Para un Preview, configure otro origen exacto y autorice ese hostname en Turnstile. No habilite dominios comodín para simplificarlo.

Después de guardar variables y cambios de código, realice un nuevo despliegue para aplicarlos. No se ha desplegado ni autorizado ninguna cuenta automáticamente.

No necesita configurar DNS de correo ni contratar Google Workspace si el remitente es la cuenta `@gmail.com` autorizada.

## 5. Prueba real después de configurar

1. Abra `/colaboradores` en el origen configurado. Compruebe que desaparece el aviso de envío no habilitado.
2. Complete un perfil de prueba identificado como tal y la verificación antiautomatización.
3. Pulse **Enviar presentación por correo** una sola vez.
4. Revise la cuenta destinataria y la carpeta de spam. El asunto será `[EDILNOVA] Presentacion de servicios` (con `/ TEST` al usar la versión de prueba).
5. Compruebe que el remitente es la cuenta autorizada y que **Responder** apunta al correo del interesado.
6. Compruebe los enlaces del sitio principal y que los contactos comerciales existentes sigan funcionando.

El mensaje de éxito se muestra solo cuando Gmail acepta el envío y se guarda su confirmación técnica. No certifica que haya llegado a la bandeja principal. Ante una respuesta perdida o un envío incierto se conserva el bloqueo para evitar duplicados: no reintente automáticamente ni recargue para forzar un nuevo envío; revise primero la recepción.

## Desarrollo local

Copie `.env.example` a `.env.local`, manteniendo el envío desactivado hasta tener credenciales propias de prueba. Vite sirve las APIs en `/api/colaboradores` y `/test/api/colaboradores`. Si habilita una prueba real local, configure el origen exacto, por ejemplo `http://localhost:5177`, y las claves de Turnstile correspondientes. Reinicie Vite al cambiar las variables. No use las credenciales de producción para pruebas automatizadas.

```powershell
npm run test:mail
npm run build
npm run check:site
```

Las pruebas de servidor simulan Gmail, OAuth, Turnstile y Redis; no requieren secretos ni envían mensajes. Los archivos del servidor no se importan en React. La autorización OAuth local no tiene una ruta pública de administración.

## Datos y operación

- Se envía un correo de texto, sin HTML, archivos adjuntos ni destinatarios elegidos por el visitante.
- El correo del interesado se valida y se utiliza solo como `Reply-To`.
- Se rechazan campos extra, encabezados inyectados, enlaces no HTTP(S), cuerpos de más de 12 KB y solicitudes fuera de la página autorizada.
- El servidor no registra formularios, tokens ni respuestas privadas de los proveedores; solo una categoría técnica de fallo. No añada volcados de solicitudes para depurar.
- La aplicación no crea una base de perfiles. El mensaje queda en Gmail; Google, Cloudflare, Upstash y Vercel procesan los datos o metadatos necesarios según sus políticas. Revise las opciones de retención y acceso de esas cuentas.
- La comprobación de origen no es autenticación y no sustituye Turnstile ni los límites distribuidos. Vercel proporciona la IP en `X-Forwarded-For`; evite colocar el endpoint detrás de un proxy ajeno sin revisar ese control. [Encabezados de Vercel](https://vercel.com/docs/headers/request-headers).
- Para detener el envío, establezca `TEST_COLLABORATORS_ENABLED=false` y vuelva a desplegar. Ante una filtración, revoque la autorización en Google, rote secretos de OAuth, Turnstile y Redis, y regenere el token antes de reactivar.
