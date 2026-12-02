# FinanceMortgage

Calculadora de inversión en renta para el mercado mexicano. La vista previa comercial ofrece una landing en `/`, un caso fijo e interactivo en `/demo` y la calculadora completa en `/calculator`. `/login` y `/activate` explican el estado de las cuentas y licencias.

## Desarrollo local

Probado con Node.js 20 y npm 10. Ejecuta desde la raíz del proyecto.

```sh
npm ci
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). La calculadora y la demo funcionan sin variables de entorno. Usa [`.env.example`](.env.example) como referencia para `.env.local`.

## Verificaciones

```sh
npx playwright install chromium
npm run lint
npm run typecheck
npm run test:e2e
PLAYWRIGHT_GUMROAD_MODE=invalid npm run test:e2e
PLAYWRIGHT_GUMROAD_MODE=valid npm run test:e2e
NEXT_PUBLIC_GUMROAD_PRODUCT_URL=https://financemortgage.gumroad.com/l/financemortgage npm run build
PLAYWRIGHT_PRODUCTION=1 PLAYWRIGHT_GUMROAD_MODE=valid npm run test:e2e
```

Detén el servidor de desarrollo antes de probar para que Playwright pueda usar su propia instancia de Next.js. Si ya tienes instalado Chrome, puedes añadir `PLAYWRIGHT_CHROME=1` a los comandos de Playwright. Las pruebas interceptan las visitas a Gumroad. La prueba de reproducción se ejecuta cuando hay un video en `public/videos`. La última ejecución de Playwright verifica que la compra permanezca deshabilitada en producción incluso con una URL configurada durante el build.

## Publicar la vista previa en Vercel

1. Usa el proyecto Vercel existente con el preset Next.js, `npm ci` y `npm run build`. Publica primero un despliegue Preview y confirma las cinco rutas, las gráficas y la descarga CSV.
2. Si cambias de dominio, configura `FINANCEMORTGAGE_SITE_URL` con el nuevo origen HTTPS antes de compilar. La canónica, las imágenes sociales y el sitemap usarán ese origen.
3. Configura `NEXT_PUBLIC_GUMROAD_PRODUCT_URL` solo para una prueba controlada en Preview, con el enlace de producto que entrega Gumroad en formato `https://<tienda>.gumroad.com/l/<producto>`. El build de producción mantiene deshabilitada la compra incluso si la variable está presente. El precio de lanzamiento propuesto se modifica en `lib/commercial.ts`.
4. Configura los destinos HTTPS aprobados de términos, privacidad, reembolsos, licencia y soporte cuando estén disponibles. El sitio muestra su estado como «Próximamente» mientras falten.
5. Para agregar el video, guarda el MP4 o WebM en `public/videos/finance-mortgage-demo.mp4` o `public/videos/finance-mortgage-demo.webm` antes de compilar. El reproductor usa una captura real de portada. Si no hay video, la landing muestra una vista del producto que lleva a la demo mediante su CTA.
6. Genera un build nuevo en el entorno Production desde el commit verificado para aplicar la configuración pública. Las entradas de la calculadora se procesan en el navegador.

## Activar ventas en una fase posterior

- Habilitar claves para el producto de Gumroad y confirmar su precio, moneda y condiciones antes de compartir el enlace de compra. Implementar sesión de Supabase Auth y un endpoint de activación en el servidor que verifique la clave para el identificador del producto. Usar una sesión de servidor para autorizar el acceso a `/calculator`.
- Vincular el identificador verificado de compra a un solo usuario mediante una restricción única en la base de datos. Hacer la activación idempotente para la misma cuenta y rechazar la segunda cuenta salvo transferencia autorizada. Permitir revocar el acceso por reembolso o contracargo mediante conciliación de compras. Mantener las credenciales en el servidor y excluir las claves de los registros.
- Validar de principio a fin la entrega, activación, segundo intento con la misma licencia y reembolso con una compra de prueba antes de habilitar el cobro público. Publicar las condiciones y los canales de soporte aprobados.

Más información en la [documentación de claves de licencia de Gumroad](https://gumroad.com/help/article/76-license-keys).

## Analítica

`lib/commercial-events.ts` define el evento de navegador `financemortgage:commercial` y sus datos permitidos. Las visitas, CTA de demo, reproducción de video, visibilidad del precio, clic de compra y entrada al flujo de activación pueden medirse mediante un adaptador futuro. El evento de activación exitosa se reserva para la confirmación de servidor. El sitio no almacena ni envía los eventos a un proveedor en esta fase.
