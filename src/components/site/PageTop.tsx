/** Opening of a page that is mostly text: no picture. */
export function PageTop({ title, sub, crumb, children }: { title: React.ReactNode; sub?: React.ReactNode; crumb?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="st-top">
      <div className="wrap">
        {crumb && <p className="st-crumb">{crumb}</p>}
        <h1>{title}</h1>
        {sub && <p className="wk-sub">{sub}</p>}
        {children}
      </div>
    </header>
  );
}
