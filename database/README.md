# Base de datos

La estructura de productos, soporte y ventas se crea con los archivos SQL numerados de esta carpeta. La autenticación del panel usa Better Auth y agrega sus tablas y columnas con su CLI.

En pgAdmin, aplica los archivos numerados en orden (`001` a `005`) sobre `nexotech_db`. Cada migración prepara las tablas para una parte del sitio.

Para ventas, aplica `003.sales.orders.sql`, `004.order-idempotency.sql` y `005.orders-contact-consent.sql` después de los esquemas anteriores. El stock se descuenta dentro de la misma transacción que crea el pedido. Al cancelar un pedido no pagado desde el panel, el stock se devuelve una sola vez. El código de compra evita pedidos duplicados si el navegador reintenta el mismo envío.

Los primeros métodos de pago son pago al recoger o coordinación directa con el negocio. El panel registra el pago como pendiente hasta que el administrador confirme que lo recibió. No se procesan tarjetas ni transferencias automáticamente. La integración con una pasarela requiere credenciales comerciales y una URL HTTPS pública para webhooks.

## Preparar la autenticación en un entorno nuevo

1. Copia `.env.example` a `.env.local` y completa `DATABASE_URL` con tus credenciales locales. Genera un valor aleatorio privado para `BETTER_AUTH_SECRET`; no lo subas a Git.
2. Instala las dependencias con `npm install`.
3. Aplica el esquema de autenticación:

   ```powershell
   npx auth@1.7.30 migrate --config ./src/lib/auth.ts --yes
   ```

4. Crea el administrador inicial. Cambia el correo y escribe tu contraseña cuando la CLI la solicite; no la agregues al comando:

   ```powershell
   npx auth@1.7.30 create-admin --config ./src/lib/auth.ts --email tu-correo@ejemplo.com --name "Administrador" --role admin
   ```

El registro público está desactivado. El panel inicia en `/admin/login`.
