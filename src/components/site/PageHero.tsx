/** Opening of a page: words on the left, a robot scene from public/images/site on the right. */
export function PageHero({
  image,
  alt,
  label,
  title,
  sub,
  children,
}: {
  image: string;
  alt: string;
  label?: string;
  title: React.ReactNode;
  sub: React.ReactNode;
  children?: React.ReactNode;
}) {
  const src = `/images/site/${image}`;
  return (
    <section className="wk-hero wk-hero-still st-hero">
      <div className="wk-hero-copy">
        <h1>
          {label && <span>{label}</span>}
          {title}
        </h1>
        <p className="wk-sub">{sub}</p>
        {children}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- images are unoptimized here, so srcSet is set by hand */}
      <img className="wk-scene" src={`${src}.webp`} srcSet={`${src}-640.webp 640w, ${src}.webp 1440w`} sizes="(max-width: 900px) 100vw, 74vw" width={1440} height={960} alt={alt} fetchPriority="high" />
    </section>
  );
}
