import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store.jsx';
import { safeLink } from '../lib/catalog.js';
import { assetUrl } from '../lib/draft.js';
import { ProductGrid } from '../components/Cards.jsx';
import ContactBlock from '../components/ContactBlock.jsx';
import { GalleryGrid } from './Projects.jsx';

const Head = ({ title, to, label }) => (
  <div className="mb-10 flex flex-wrap items-end justify-between gap-3 sm:mb-14">
    <h2 className="text-4xl sm:text-6xl">{title}</h2>
    {to && <a className="link text-sm font-semibold" href={to}>{label}</a>}
  </div>
);
const Section = ({ children, className = '' }) => <section className={`wrap py-16 sm:py-24 ${className}`}>{children}</section>;

function Banners({ images }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (images.length < 2 || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((x) => x + 1), 5000);
    return () => clearInterval(t);
  }, [images.length, paused]);
  const at = i % images.length;
  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)}>
      <img src={assetUrl(images[at])} alt={`Showroom banner ${at + 1}`} className="aspect-[4/5] w-full rounded-lg object-cover" />
      {images.length > 1 && (
        <div className="mt-2 flex justify-center">
          {images.map((_, n) => <button key={n} className="p-2" aria-label={`Show banner ${n + 1}`} aria-current={n === at} onClick={() => { setI(n); setPaused(true); }}><span className={`block h-1.5 w-8 ${n === at ? 'bg-gold' : 'bg-line'}`} /></button>)}
        </div>
      )}
    </div>
  );
}

/** The one scroll effect: as you scroll, the ceiling light behind the logo grows brighter and the logo drifts up. */
function Hero() {
  const { settings: s, logo } = useStore();
  const ref = useRef(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current;
        if (el) el.style.setProperty('--p', Math.min(1, window.scrollY / (el.offsetHeight || 800)).toFixed(3));
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => { window.removeEventListener('scroll', update); cancelAnimationFrame(raf); };
  }, []);
  const words = s.company.name.split(' ');
  const first = words.slice(0, 2).join(' ');
  const rest = words.slice(2).join(' ');
  return (
    <section ref={ref} className="relative overflow-hidden border-b border-line">
      <div className="wrap grid min-h-[calc(100svh-7rem)] items-center gap-10 py-12 lg:grid-cols-[1.25fr_1fr] lg:py-8">
        <div>
          <h1 className="text-[clamp(2.6rem,6.2vw,5.75rem)] leading-[1.02]">
            {first}
            {rest && <span className="block text-gold">{rest}</span>}
          </h1>
          <p className="mt-6 font-display text-2xl sm:text-3xl">{s.hero.headline}</p>
          <p className="mt-4 max-w-lg text-muted">{s.hero.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {s.hero.buttons.filter((b) => safeLink(b.link)).map((b) => (
              <a key={b.label + b.link} href={safeLink(b.link)} className={`btn ${b.style === 'secondary' ? 'btn-secondary' : 'btn-primary'}`}>{b.label}</a>
            ))}
          </div>
          <p className="mt-10 border-l-2 border-gold pl-3 font-display text-lg">{s.home.experienceText}</p>
        </div>
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div aria-hidden className="absolute -inset-[18%] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-gold)_55%,transparent)_0%,transparent_62%)]" style={{ opacity: 'calc(.35 + var(--p, 0) * .65)' }} />
          <div className="relative" style={{ transform: 'translateY(calc(var(--p, 0) * -56px))' }}>
            {s.hero.images.length ? <Banners images={s.hero.images} /> : <img src={logo} alt={`${s.company.name} logo`} className="logo-plate w-full shadow-2xl" width="1024" height="1024" />}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { settings: s, categories, products, gallery } = useStore();
  const h = s.home;
  const chosen = h.categoryIds.map((id) => categories.find((c) => c.id === id)).filter(Boolean);
  const list = chosen.length ? chosen : categories;
  const featured = h.featuredProductIds.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const years = new Date().getFullYear() - Number(s.company.since);
  return (
    <>
      <Hero />
      <Section>
        <Head title={h.categoryTitle} to="#/categories" label="See all categories" />
        <ul className="divide-y divide-line border-y border-line">
          {list.map((c) => {
            const n = products.filter((p) => p.category === c.id).length;
            return (
              <li key={c.id}>
                <a href={`#/category/${c.id}`} className="group flex items-baseline justify-between gap-4 py-5 sm:py-7">
                  <span className="font-display text-2xl transition-[transform,color] duration-300 group-hover:translate-x-3 group-hover:text-gold sm:text-4xl">{c.name}</span>
                  <span className="shrink-0 text-sm text-muted">{n} {n === 1 ? 'product' : 'products'}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </Section>
      {featured.length > 0 && (
        <Section className="pt-0 sm:pt-0">
          <Head title={h.featuredTitle} to="#/products" label="See all products" />
          <ProductGrid products={featured} />
        </Section>
      )}
      <Section className="grid gap-12 border-t border-line lg:grid-cols-2">
        <div>
          <h2 className="text-4xl sm:text-6xl">{h.aboutTitle}</h2>
          <p className="mt-6 max-w-lg text-lg text-muted">{h.aboutText}</p>
          <a className="btn btn-secondary mt-8" href="#/about">About us</a>
        </div>
        <p className="flex items-end gap-5 lg:justify-end">
          <span className="font-display text-[clamp(6rem,16vw,12rem)] leading-none text-gold">{years}</span>
          <span className="max-w-40 pb-4 text-muted">years since we started in {s.company.since}</span>
        </p>
      </Section>
      <Section className="pt-0 sm:pt-0">
        <h2 className="mb-10 text-4xl sm:mb-14 sm:text-6xl">{h.whyTitle}</h2>
        <ul className="grid gap-10 md:grid-cols-3">
          {h.why.map((w) => <li key={w.title} className="border-t border-gold pt-5"><h3 className="text-2xl">{w.title}</h3><p className="mt-2 text-muted">{w.text}</p></li>)}
        </ul>
      </Section>
      <Section className="border-t border-line">
        <Head title={h.projectsTitle} to="#/projects" label="Open projects gallery" />
        <GalleryGrid items={gallery.slice(0, 3)} />
      </Section>
      <Section className="pt-0 sm:pt-0">
        <Head title="Contact us" />
        <ContactBlock />
      </Section>
    </>
  );
}
