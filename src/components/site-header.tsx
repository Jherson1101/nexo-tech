export function SiteHeader() {
  return (
    <>
      <div className="announcement"><span className="announcement-dot" /> Tecnología que te sigue el ritmo <span className="announcement-divider">·</span> Envíos a todo el Perú</div>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Nexo, inicio"><span className="brand-mark">n<span>.</span></span><span className="brand-name">nexo<span>tech</span></span></a>
        <nav className="main-nav" aria-label="Navegación principal"><a href="#tienda">Tienda</a><a href="#categorias">Categorías</a><a href="#soporte">Soporte técnico</a></nav>
        <div className="header-actions"><a className="search-link" href="#tienda"><span aria-hidden="true">⌕</span> <span>¿Qué estás buscando?</span></a><a className="cart-link" href="#tienda" aria-label="Carrito, 0 productos">♧ <span className="cart-count">0</span></a></div>
      </header>
    </>
  );
}
