# FinanceMortgage

Calculadora de inversión en renta para el mercado mexicano. La página principal y la demo fija son públicas. La calculadora completa en `/calculator` requiere una sesión y acceso vigente al producto `finance-mortgage` en ProductHub.

## Desarrollo y pruebas

Usa Node.js 20.19 o una versión posterior compatible con Next.js.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npx playwright install chromium
npm run test:e2e
PLAYWRIGHT_CHECKOUT=1 npm run test:e2e -- tests/purchase.spec.ts
```

Playwright inicia una instancia local de prueba de OIDC y verifica el flujo de autorización de la calculadora. En una instalación de desarrollo, copia `.env.example` a `.env.local` y configura un cliente de ProductHub para usar la calculadora. La portada y la demo funcionan sin credenciales.

## Integración y despliegue

En validación conserva el catálogo oculto y los dos controles de compra en `false`. El producto de Stripe se vincula después de las pruebas locales y de la autorización para producción.
`GET /api/access` consulta ProductHub con el token del servidor. Devuelve 200 para acceso vigente, 401 para login o renovación, 403 para falta de permisos y 503 si no hay respuesta confiable. La revocación se aplica en la siguiente consulta de servidor o recarga. El navegador conserva los cálculos ya abiertos.


1. Registra `finance-mortgage` en el catálogo de ProductHub. Configura su URL de apertura hacia `/calculator` y guarda el borrador. Para el lanzamiento se utilizará un precio de pago único en MXN. La página de compra en ProductHub muestra el precio del catálogo.
2. Registra un cliente confidencial OAuth por entorno en el proyecto Supabase de ProductHub. Usa autenticación `client_secret_post` y registra la URL exacta `https://<dominio-financemortgage>/auth/callback`. Guarda el client ID y callback en ProductHub.
3. Completa las variables de servidor de `.env.example` en FinanceMortgage. Usa una clave de sesión distinta por entorno. Genera cada clave con `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. El SDK se instala desde el tarball versionado de `vendor/`.
4. Usa el proveedor simulado de Playwright con `PLAYWRIGHT_CHECKOUT=1` para verificar el enlace de compra local. Prueba los eventos de pago en la base de pruebas de ProductHub. Confirma que la devolución retira el acceso y que `/demo` continúa disponible.
5. Conserva la vista previa de producción hasta verificar el flujo completo. Para el corte, confirma las URLs legales y el precio, configura las credenciales OAuth de producción y deja las compras cerradas hasta habilitar ambos lados del flujo.

## Contenido comercial

Configura `FINANCEMORTGAGE_SITE_URL` al cambiar el dominio canónico. Para agregar un video, guarda el MP4 o WebM en `public/videos/finance-mortgage-demo.mp4` o `public/videos/finance-mortgage-demo.webm`. La página muestra la imagen de portada y el enlace a la demo cuando no hay video.

`lib/commercial-events.ts` define eventos de navegador con los datos permitidos. La aplicación no envía esos eventos a un proveedor. Los datos ingresados en la calculadora se procesan en el navegador.

## Validación de acceso y recuperación

La integración usa el SDK 0.1.2 del commit local `5aa617c` de ProductHub. En Vercel solo una preview con `PRODUCTHUB_PRODUCT=finance-mortgage-qa` usa el producto oculto de QA. Sus compras permanecen deshabilitadas. Producción siempre exige `finance-mortgage`.

`PLAYWRIGHT_PRODUCTION=1 npm run test:e2e` usa el build local y el simulador. Para comprobar el dominio público sin credenciales ejecuta `npm run test:remote`. Para una preview indica `FINANCEMORTGAGE_TEST_ORIGIN` con el origen HTTPS. La protección de Vercel debe admitir la sesión de prueba. Con `PLAYWRIGHT_CHROME=1` se usa Chrome instalado.

Si se necesita suspender el acceso, configura `FINANCEMORTGAGE_MAINTENANCE=true` en el entorno afectado y vuelve a desplegar esta versión. Verifica que la API devuelva 503, la calculadora redirija a indisponibilidad y la demo siga pública. Para recuperar, corrige la causa, vuelve a desplegar con el indicador en false y repite las pruebas. Consulta el [plan y la matriz de pruebas](docs/plan-producthub-login.md).
