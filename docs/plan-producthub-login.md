# FinanceMortgage · Actualización del SDK de ProductHub y pruebas de login

Revisión del 23 de diciembre de 2026 para el producto `finance-mortgage`.

**Estado actual.** [FinanceMortgage](https://finance-mortage-calculator.vercel.app/calculator) está en producción con `@producthub/next@0.1.2`. Se exige sesión y permiso vigente. La portada y la demo son públicas. La [licencia personal](https://producthub-psi.vercel.app/buy/finance-mortgage) está a la venta por 299 MXN con acceso de por vida.

## Activación de ventas · 24 de diciembre de 2026

Se habilitaron las compras en producción con un único precio activo. La oferta de ProductHub muestra 299 MXN, pago único y el botón para continuar a Stripe. QA permanece fuera del catálogo. Se verificaron la versión y los eventos del webhook de Stripe. No se efectuó un pago real.

Para suspender ventas, oculta la ficha de FinanceMortgage en ProductHub, revisa las sesiones de pago abiertas y desactiva `FINANCEMORTGAGE_CHECKOUT_ENABLED` al volver a desplegar FinanceMortgage. El interruptor de ProductHub afecta a todo su catálogo. Conserva los webhooks activos para procesar pagos pendientes y reembolsos.

## Despliegue oficial y verificación del backend · 23 de diciembre de 2026

Vercel publicó el commit `4995665` de `main` en el despliegue `dpl_AJ9n7wTeFdeSVUV82PdQAG9gKrsC`. Las tres pruebas de `npm run test:remote` pasaron en el dominio oficial. La prueba interactiva reutilizó la sesión existente de ProductHub y aceptó el consentimiento de FinanceMortgage con alcance `openid`.

| Caso | Resultado |
| --- | --- |
| Sin sesión | La calculadora redirigió al login. La API devolvió 401 con caché privada desactivada. |
| Consentimiento y callback sin permiso | Retorno al dominio oficial y redirección a `/access-required`. API 403. |
| Acceso temporal | API 200, precio editable y acceso conservado tras recargar. |
| Permiso retirado | Cero permisos activos para la cuenta en el producto. API 403 y controles ocultos tras recargar. |
| Cierre de sesión local | POST 303 a la portada. API 401 y nueva redirección al login. Demo 200 y botón de compra desactivado. |

Vercel no reportó errores de ejecución de nivel error o fatal en la consulta de los últimos 15 minutos del despliegue. Quedan por validar en producción un ingreso nuevo con Google y otro por correo, el rechazo del consentimiento y la renovación tras expirar el token. No se realizaron cobros.

## Ejecución del 23 de diciembre de 2026

- SDK compilado desde ProductHub, commit local `5aa617c`. El archivo de npm coincide byte por byte con el instalado en FinanceMortgage.
- FinanceMortgage `4995665` en [preview de Vercel](https://finance-mortage-calculator-git-fm-qa-eduardovelardes-projects.vercel.app/calculator) con cliente propio, producto oculto `finance-mortgage-qa` y nueve variables exclusivas de la rama `fm-qa`. El acceso de Vercel a la preview es independiente de la sesión de ProductHub.
- Instalación limpia, lint, TypeScript y compilación correctos. Playwright local con Chrome aprobó 17 casos y omitió el reproductor por falta de video. En mantenimiento, la calculadora redirigió a indisponibilidad, la API devolvió 503 y la demo respondió 200.
- En producción de FinanceMortgage pasó el caso de portada y demo. Fallaron los dos casos de autenticación por acceso anónimo y 404 de la API y del inicio de OAuth. Estas pruebas correspondían a `4cd1780`, antes del despliegue oficial.
- La primera prueba con Supabase real llegó a ReleaseReady y recibió 400 por un identificador de autorización de 32 caracteres. Se corrigió el formato en [ProductHub](https://github.com/EduardoVelarde/ProductHub/commit/34e0ea279aa3683aceed6db9a3192dead9366d8c) y [ReleaseReady](https://github.com/EduardoVelarde/releaseReady/commit/11391e2be3ae463db1a2d3c88fe40ecdd381da16). Las 21 migraciones compartidas coincidieron con los archivos del repositorio. Pasaron 14 pruebas de ProductHub, 142 de ReleaseReady y tres de integración con el formato de 32 caracteres y proveedor simulado.
- Tras la publicación de ambos ajustes, la preview devolvió 307 a login, la API respondió 401 con `private, no-store` y la calculadora ocultó los controles. Se verificaron el callback exacto, PKCE S256, state y nonce. Supabase y ReleaseReady respondieron 302, ProductHub redirigió al login y el formulario de correo cargó con 200.

### Validación real de Google en QA · 20:03 de Monterrey

La primera autenticación terminó en ReleaseReady. ProductHub enviaba el callback con `next` y Supabase tenía registrada la URL exacta sin parámetros. Se configuró `AUTH_FLOW_SECRET` en ProductHub y se volvió a desplegar el commit `34e0ea2`. Se comprobó el retorno fijo, el registro del perfil y el consentimiento `openid` para FinanceMortgage QA. La lista de Supabase y la URL principal de ReleaseReady se conservaron.

| Prueba | Resultado observado |
| --- | --- |
| Cuenta autenticada sin permiso | La API respondió 403. La calculadora redirigió a `/access-required` sin controles. |
| Permiso temporal de QA | La API respondió 200. Se pudo editar el precio y recargar la página con acceso vigente. |
| Revocación | La cuenta quedó sin permisos activos de QA. La API volvió a 403 y la calculadora quedó bloqueada. |
| Cierre de sesión del producto | POST 303 a la portada. La API devolvió 401, la calculadora redirigió al login y la demo respondió 200. |

Se retiró el permiso temporal y se cerró la sesión local de FinanceMortgage. Se conservó el consentimiento de la cuenta en ProductHub. Quedan pendientes en el entorno real el método de correo, el rechazo de consentimiento, la expiración y la renovación.

### Configuración previa al despliegue

Se verificaron un cliente OAuth confidencial exclusivo de producción y el callback exacto `https://finance-mortage-calculator.vercel.app/auth/callback`. Vercel tiene nueve variables de producción, con los secretos separados de QA. En ese momento el despliegue público aún estaba en `4cd1780`.

ProductHub vincula `finance-mortgage` al producto existente de Stripe `finance-mortage` (`prod_VqK7RI4cU3T3Az`) y al precio `price_1UodTJHPMHWcekpPsWQui3vz`. Se verificó un pago único de 299 MXN con acceso vitalicio. La ficha sigue oculta y la compra está deshabilitada. No se realizaron cargos.

## Evidencia inicial

| Entorno | Comprobación | Resultado |
| --- | --- | --- |
| [Producción](https://finance-mortage-calculator.vercel.app) | Vercel, [commit 4cd1780](https://github.com/EduardoVelarde/financeMortageCalculator/commit/4cd178009ce54779b8a8cd86199336f82ec83dce) de main | La versión publicada ofrece la vista previa comercial y aún no incluye el SDK. |
| Navegador sin sesión | `/calculator` → 200 | Se muestra el campo «Precio de la propiedad» sin redirigir al login. |
| Navegador sin sesión | `/login` → 200, `/api/access` → 404, `/demo` → 200 | Falta el enlace a ProductHub. No fue posible iniciar OAuth real. La demo está disponible. |
| Vercel | El listado de variables del proyecto FinanceMortgage llegó vacío | Confirmar la configuración efectiva por entorno. No se consultaron valores descifrados. |
| ProductHub | Producción en `3f9b7d0`. El [paquete de main](https://github.com/EduardoVelarde/ProductHub/blob/3f9b7d0e4b2e55758a4e66c32f812a0dd2ee5b8a/packages/next/package.json) declara `0.1.0` | La versión `0.1.2` y los ajustes de consentimiento son cambios locales pendientes de versionar. |
| FinanceMortgage local | Rama `producthub-v1-qa`, cambios sin commit | La integridad de `vendor/producthub-next-0.1.2.tgz` coincide con el lockfile. Su `dist/index.js` coincide con el instalado y el compilado local de ProductHub. |

La compilación local terminó correctamente. **Pasaron 7 de 7 pruebas** de [autenticación y acceso](../tests/purchase.spec.ts) con Chrome instalado. Cubren acceso y revocación con cierre de sesión, callback sin solicitud previa, permisos de la API y demo, renovación, expiración, sesión inválida y caída del proveedor.

```sh
npm run build
PLAYWRIGHT_CHROME=1 PLAYWRIGHT_PRODUCTION=1 npm run test:e2e -- tests/purchase.spec.ts --grep-invert 'enlace de compra'
```

En [Playwright](../playwright.config.ts), `PLAYWRIGHT_PRODUCTION=1` ejecuta `next start` en `127.0.0.1:3100` con [OIDC simulado](../tests/oidc-fixture.mjs) en el puerto 3199. Se usó Chrome porque faltaba el Chromium requerido por Playwright.

## Plan de actualización

1. **Fijar la versión en ProductHub.** Revisar y versionar los cambios en `packages/next` que validan el origen del callback y evitan bucles de renovación ante un 401. Registrar el commit de origen, ejecutar `npm pack -w @producthub/next` y comparar el contenido con el paquete local. Si cambia el código de una versión ya distribuida, asignar una versión nueva.
2. **Completar la integración en FinanceMortgage.** Incluir el paquete elegido, manifiesto, lockfile, las cuatro rutas de `app/auth`, las páginas de login y acceso denegado, la protección de `/calculator`, `/api/access` y las pruebas. Revisar por separado los cambios ajenos al login. Validar desde una copia limpia con `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build` y la suite completa de Playwright. Añadir una aserción de 503 para la API ante una caída simulada.
3. **Probar los tres servicios.** Ejecutar en ProductHub `npx playwright test --config playwright.cross.config.ts` con los tres builds locales y PostgreSQL desechable, según `ProductHub/docs/integracion-productos.md`. Verificar el paso por ReleaseReady al consentimiento de ProductHub, la aprobación, el rechazo y la reutilización de sesión. Confirmar el estado de la migración `20261220000000_direct_sessions_only` de ReleaseReady antes de habilitar el cliente externo.
4. **Preparar cada entorno.** Comprobar el registro de `finance-mortgage` y vincular su cliente OAuth confidencial de Supabase sin duplicarlo. Usar `client_secret_post`, con cliente y clave de sesión distintos por entorno. En preview usar un dominio estable. En producción registrar exactamente `https://finance-mortage-calculator.vercel.app/auth/callback` y abrir el producto en `/calculator`. Configurar en servidor las siete variables `PRODUCTHUB_*` de [.env.example](../.env.example), confirmar el dominio canónico y mantener desactivados el modo demo local, las compras en ambos servicios y la publicación en catálogo.
5. **Validar y publicar por etapas.** Ejecutar la matriz en preview con el proveedor real. Confirmar que quienes deban conservar acceso tengan permiso. Preparar una versión de respaldo que mantenga la restricción. Tras autorizar el cambio, publicar y verificar primero los ajustes necesarios de los servicios compartidos y después FinanceMortgage. Repetir la matriz en el dominio público.

## Matriz de pruebas de producción

Usar sesiones aisladas y cuentas dedicadas con y sin permiso. Separar la configuración de Playwright para el dominio real, sin servidores locales ni llamadas a `/fixture/*`. Evitar pagos reales, interrupciones del proveedor y cambios a cuentas de clientes.

| Caso | Resultado para aprobar |
| --- | --- |
| Abrir `/calculator` sin sesión | Redirige a `/login?next=%2Fcalculator`, oculta los controles y `/api/access` devuelve 401. Portada y demo públicas. |
| Entrar con Google y con correo en sesiones separadas | Cada método completa el consentimiento y el callback. Con permiso vuelve a `/calculator`, permite editar y devuelve 200 en la API también al recargar. |
| Entrar sin permiso | Muestra `/access-required` sin controles de cálculo. La API devuelve 403. |
| Rechazar el consentimiento sin sesión previa en FinanceMortgage | Muestra `/access-required?status=sign-in`. La API devuelve 401. |
| Cerrar sesión y volver a entrar | El POST de salida vuelve a la portada y la API devuelve 401. Una nueva entrada permite reutilizar la sesión de ProductHub si sigue vigente. |
| Esperar la expiración del token | Con renovación válida se mantiene el acceso sin bucles. Con sesión vencida se solicita login. |
| Revocar solo el permiso de una cuenta de prueba autorizada | La siguiente consulta devuelve 403 y la recarga bloquea la calculadora. Restaurar el permiso inicial al finalizar. |

Registrar hora, entorno, commit, ruta sin parámetros, estado HTTP y resultado. Revisar errores en Vercel. Omitir cookies, códigos, tokens y datos personales. Comprobar que la API devuelve `Cache-Control: private, no-store`.

**Criterio de salida.** Aprobar cuando se cumpla la matriz sin bucles, errores de callback ni acceso sin permiso. Ante una regresión, detener la promoción o restaurar una versión compatible que conserve el control de acceso. Si aún no existe, mostrar indisponibilidad en la calculadora y mantener pública la demo. Volver a `4cd1780` reabriría el acceso completo.
