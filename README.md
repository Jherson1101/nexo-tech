# Nexo Tech

Proyecto web para una tienda de tecnología y soporte técnico en Perú. **Nexo Tech es un nombre provisional**; los datos comerciales todavía se deben confirmar antes de abrir el sitio al público.

## Qué incluye

- Catálogo conectado a PostgreSQL y administración de categorías y productos.
- Formulario de soporte y panel privado de solicitudes.
- Carrito, creación de pedidos, seguimiento privado e inventario.
- Registro manual de pagos: pago al recoger o coordinación con el negocio. No se procesan pagos en línea.
- Panel administrativo protegido con Better Auth.

## Tecnologías y organización

- Next.js App Router, React y TypeScript.
- PostgreSQL para catálogo, soporte, pedidos y autenticación.
- Server Components para páginas, Server Actions para cambios y consultas parametrizadas a la base de datos.
- `src/app`: rutas y acciones; `src/components`: interfaz; `src/data`: consultas; `src/lib`: conexión y autenticación; `database`: migraciones SQL.

## Ejecutar en local

1. Instala Node.js y PostgreSQL.
2. Copia `.env.example` a `.env.local` y configura la conexión y un secreto privado para Better Auth. No compartas ni subas `.env.local`.
3. Instala dependencias:

   ```powershell
   npm install
   ```

4. En pgAdmin, ejecuta `database/001.catalog.schema.sql` a `database/005.orders-contact-consent.sql`, en ese orden y sobre `nexotech_db`.
5. Crea las tablas de autenticación y el primer administrador con los pasos de [database/README.md](database/README.md). La CLI solicita la contraseña de forma interactiva; no la escribas como argumento.
6. Inicia el servidor:

   ```powershell
   npm run dev
   ```

Abre <http://localhost:3000>. El panel está en `/admin/login`.

## Antes de publicar

Completa y revisa la identidad final del negocio, correo y teléfono de contacto, dirección y horario, cobertura y costo de entrega, medios de pago, productos y políticas de privacidad, cambios, devoluciones y garantía. El sitio actual coordina manualmente entregas y pagos; el costo de envío no está incluido en el total del carrito.

La publicación y el dominio propio se definirán en una etapa posterior. Para verificar el proyecto localmente, ejecuta `npm run lint` y `npm run build`.
