# Nexo Tech

Sitio web inicial para un negocio peruano de tecnología y soporte técnico. **Nexo Tech** es un nombre temporal.

## Tecnologías

- Next.js con App Router y React
- TypeScript
- CSS global para los estilos iniciales
- Git para el historial de cambios

## Arquitectura inicial

Empezamos con una arquitectura pequeña organizada por responsabilidad:

```text
src/
  app/                 Rutas, layout global y estilos
  components/          Piezas de interfaz reutilizables
  data/                Datos de ejemplo del catálogo
```

En Next.js, `src/app/page.tsx` representa la página de inicio (`/`) y `layout.tsx` comparte la estructura general y los metadatos. Los componentes se mantienen como Server Components mientras no necesiten estado o interacción del navegador; cuando incorporemos búsqueda o carrito interactivo, añadiremos componentes cliente solo donde hagan falta. Los datos de productos están separados para que después podamos sustituirlos por una base de datos sin rehacer toda la presentación.

No estamos usando todavía una arquitectura de microservicios ni capas de backend: para una primera versión serían complejidad sin necesidad. Cuando aparezcan funciones como reservas de reparación, usuarios o inventario, definiremos los módulos y persistencia que esas funciones requieran.

## Ejecutar localmente

```bash
npm run dev
```

Abre <http://localhost:3000> en el navegador. En PowerShell, si `npm` está bloqueado por la política de scripts, usa `npm.cmd run dev`.

## Flujo de Git

Antes de guardar un cambio, revisa qué cambió:

```bash
git status
git diff
```

Agrupa archivos relacionados y escribe un commit breve en español o inglés, en presente, con el tipo de cambio al inicio. Seguiremos el formato **Conventional Commits**:

```text
tipo: descripción breve
```

Tipos útiles: `feat` para una función nueva, `fix` para corregir un error, `docs` para documentación y `refactor` para reorganizar código sin cambiar lo que ve el usuario.

Ejemplos:

```text
feat: crea la portada de Nexo Tech
docs: explica la arquitectura inicial
fix: corrige el menú en móviles
```

Luego:

```bash
git add src README.md
git commit -m "feat: crea la portada de Nexo Tech"
```

Un commit guarda una unidad pequeña y entendible en el historial local. Publicarlo en GitHub (con `git push`) es otro paso; primero conectaremos un repositorio remoto cuando quieras compartir el proyecto.
