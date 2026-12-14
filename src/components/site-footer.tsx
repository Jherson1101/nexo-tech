import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="brand footer-brand" href="/" aria-label="Nexo Tech, inicio"><span className="brand-mark">n<span>.</span></span><span className="brand-name">nexo<span>tech</span></span></Link>
      <span>Tecnología para tu día a día.</span>
      <span>© 2026 Nexo Tech</span>
    </footer>
  );
}
