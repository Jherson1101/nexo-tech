import Link from "next/link";
import { CartButton } from "@/components/cart-button";

export function SiteHeader() {
  return (
    <>
      <div className="announcement"><span className="announcement-dot" /> Tecnología que te sigue el ritmo <span className="announcement-divider">·</span> Entregas por coordinar</div>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Nexo, inicio"><span className="brand-mark">n<span>.</span></span><span className="brand-name">nexo<span>tech</span></span></Link>
        <nav className="main-nav" aria-label="Navegación principal"><Link href="/tienda">Tienda</Link><Link href="/#categorias">Categorías</Link><Link href="/soporte">Soporte técnico</Link></nav>
        <div className="header-actions"><Link className="search-link" href="/tienda"><span aria-hidden="true">⌕</span> <span>¿Qué estás buscando?</span></Link><CartButton /></div>
      </header>
    </>
  );
}
