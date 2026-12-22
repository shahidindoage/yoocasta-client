import { useEffect, useRef, useState } from 'react';
import api from '../api/axios';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';

const pageButton =
  'inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full px-3 font-extrabold transition-colors';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const pageList = (current: number, total: number): (number | 'gap')[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  const pages: (number | 'gap')[] = [1];
  if (start > 2) pages.push('gap');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push('gap');
  pages.push(total);
  return pages;
};

type Work = { id: string; name: string; categoryId: string; category: { id: string; name: string }; duration: string; date: string; shortDescription: string; imageUrl: string; videoUrl: string | null };
const formatDate = (date: string) => {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
};
const mosaicClass = (index: number) => {
  const pattern = [
    'work-tile-feature', 'work-tile-small', 'work-tile-small', 'work-tile-wide',
    'work-tile-tall', 'work-tile-small', 'work-tile-small', 'work-tile-small', 'work-tile-banner',
  ];
  return pattern[index % pattern.length];
};
const toEmbedUrl = (raw: string) => {
  try {
    const url = new URL(raw);
    if (url.hostname.includes('youtu.be')) return `https://www.youtube-nocookie.com/embed/${url.pathname.slice(1)}?autoplay=1&rel=0`;
    if (url.hostname.includes('youtube.com')) {
      const id = url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).pop();
      if (id && id !== 'embed') return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      if (id === 'embed') return `${url.origin}${url.pathname}?autoplay=1&rel=0`;
    }
    if (url.hostname.includes('vimeo.com')) {
      const id = url.pathname.split('/').filter(Boolean).pop();
      if (id) return `https://player.vimeo.com/video/${id}?autoplay=1`;
    }
  } catch { /* invalid links are rendered as video sources and may be downloadable media URLs */ }
  return null;
};

export default function WorksPage() {
  const [cms, setCms] = useState<{ metaTitle?: string; metaDescription?: string; pageHeading?: string; pageDescription?: string }>({});
  const [works, setWorks] = useState<Work[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [playerStarted, setPlayerStarted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openFilm = (index: number) => { setPlayerStarted(false); setActiveIndex(index); };
  useEffect(() => {
    let active = true;
    api.get('/cms/work').then(({ data }) => {
      if (!active || !data?.data) return;
      const pageContent = data.data;
      setCms(pageContent);
      if (pageContent.metaTitle) document.title = pageContent.metaTitle;
      if (pageContent.metaDescription) {
        let meta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
        if (!meta) {
          meta = document.createElement('meta');
          meta.name = 'description';
          document.head.appendChild(meta);
        }
        meta.content = pageContent.metaDescription;
      }
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    api.get('/works', { params: { page, limit: 9 } })
      .then(({ data }) => { if (active) { setWorks(data.data.works); setPages(data.data.pagination.totalPages); setActiveIndex(null); } })
      .catch(() => { if (active) setError('Could not load our work. Please try again.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page, retry]);
  useEffect(() => {
    if (activeIndex === null) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    dialogRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveIndex(null);
      if (event.key === 'ArrowRight') { setPlayerStarted(false); setActiveIndex(i => i === null ? null : (i + 1) % works.length); }
      if (event.key === 'ArrowLeft') { setPlayerStarted(false); setActiveIndex(i => i === null ? null : (i + works.length - 1) % works.length); }
      if (event.key === 'Tab') {
        const controls = dialogRef.current?.querySelectorAll<HTMLElement>('button, iframe, video[controls]');
        if (!controls?.length) return;
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKey); previouslyFocused?.focus(); };
  }, [activeIndex, works.length]);
  const activeWork = activeIndex === null ? null : works[activeIndex];
  const embedded = activeWork?.videoUrl ? toEmbedUrl(activeWork.videoUrl) : null;
  const go = (offset: number) => { setPlayerStarted(false); setActiveIndex(i => i === null ? null : (i + offset + works.length) % works.length); };
  const changePage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > pages || nextPage === page) return;
    setActiveIndex(null);
    setPage(nextPage);
    document.querySelector('#work-gallery')?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return <div className="overflow-hidden bg-white font-jakarta text-[#0B1E6B]">
    <style>{`
      .work-mosaic{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:260px;gap:6px}
      .work-tile{position:relative;min-width:0;overflow:hidden;border:0;padding:0;border-radius:6px;background:#0B1E6B;color:#fff;text-align:left;cursor:pointer}
      .work-tile img{transition:transform .5s ease}.work-tile:hover img{transform:scale(1.06)}
      .work-tile .work-play{transition:transform .25s ease,background .25s ease}.work-tile:hover .work-play{transform:scale(1.12);background:#FF4FA3}
      .work-tile-feature{grid-column:span 2;grid-row:span 2}.work-tile-wide{grid-column:span 2}.work-tile-tall{grid-row:span 2}.work-tile-banner{grid-column:span 3}
      .work-tile-title{font-size:20px}.work-tile-feature .work-tile-title{font-size:40px}.work-tile-wide .work-tile-title,.work-tile-tall .work-tile-title{font-size:28px}.work-tile-banner .work-tile-title{font-size:32px}
      .work-tile:focus-visible{outline:3px solid #C71E7B;outline-offset:2px}
      @media(max-width:900px){.work-mosaic{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:230px}.work-tile-feature{grid-column:span 2;grid-row:span 2}.work-tile-wide{grid-column:span 2}.work-tile-tall{grid-row:span 2}.work-tile-banner{grid-column:span 2}}
      @media(max-width:560px){.work-mosaic{grid-template-columns:1fr;grid-auto-rows:260px;gap:8px}.work-tile-feature,.work-tile-wide,.work-tile-tall,.work-tile-banner{grid-column:span 1;grid-row:span 1}.work-tile .work-tile-title{font-size:26px}}
      @media(prefers-reduced-motion:reduce){.work-tile img,.work-tile .work-play{transition:none}}
    `}</style>
    <section>
      <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-10 pt-16 text-center">
        <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#C71E7B]">Our work</div>
        <h1 className="mx-auto mb-0 mt-3.5 max-w-[980px] font-grotesque text-[clamp(44px,7vw,104px)] font-extrabold leading-[0.95] tracking-[-3px]">{cms.pageHeading || 'Faces you have seen. Films we cast.'}</h1>
        <p className="mx-auto mb-0 mt-6 max-w-[560px] text-lg leading-[1.6] text-[#4A5588]">{cms.pageDescription || 'Tap any film to watch it.'}</p>
      </div>
    </section>
    <section id="work-gallery" className="mx-auto max-w-[1440px] scroll-mt-24 px-[clamp(12px,2vw,28px)] pb-[88px]" aria-busy={loading}>
      {error ? <div className="py-12 text-center text-sm font-bold text-[#C71E7B]" role="alert">{error} <button className="underline" onClick={() => setRetry(n => n + 1)}>Retry</button></div> : loading ? <div className="work-mosaic" aria-label="Loading work">{Array.from({ length: 9 }, (_, i) => <div key={i} className={`${mosaicClass(i)} rounded-md bg-[#FFEAF4]`} />)}</div> : works.length === 0 ? <p className="py-14 text-center text-[#4A5588]">Our films are coming soon.</p> : <div className="work-mosaic">
        {works.map((work, index) => <button ref={el => { tileRefs.current[index] = el; }} key={work.id} type="button" className={`work-tile ${mosaicClass(index)}`} onClick={() => openFilm(index)} aria-label={`Watch ${work.name}`}>
          <img src={work.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" loading={index < 4 ? 'eager' : 'lazy'} />
          <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,30,107,0)_35%,rgba(11,30,107,0.92)_100%)]" />
          {work.videoUrl && <span className="work-play absolute right-4 top-4 flex h-[46px] w-[46px] items-center justify-center rounded-full bg-white/90"><Play className="h-[18px] w-[18px] fill-[#0B1E6B] text-[#0B1E6B]" /></span>}
          <span className="absolute bottom-4 left-[18px] right-[18px] block"><span className="block text-xs font-extrabold tracking-[1px] text-[#FF4FA3]">{work.category.name} · {work.duration}</span><span className="work-tile-title mt-1.5 block font-grotesque font-extrabold leading-[1.1]">{work.name}</span></span>
        </button>)}
      </div>}
      {!loading && works.length > 0 && pages > 1 && (
        <nav aria-label="Work pages" className="mt-12 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => changePage(page - 1)}
            disabled={page === 1}
            className={`${pageButton} gap-1 border-2 border-[#0B1E6B] bg-white pl-3 pr-4 text-[#0B1E6B] hover:bg-[#FFEAF4] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white`}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>
          {pageList(page, pages).map((p, i) =>
            p === 'gap' ? (
              <span key={`gap-${i}`} aria-hidden="true" className="px-1 font-extrabold text-[#4A5588]">…</span>
            ) : (
              <button
                type="button"
                key={p}
                onClick={() => changePage(p)}
                aria-label={`Page ${p}`}
                aria-current={p === page ? 'page' : undefined}
                className={`${pageButton} ${
                  p === page
                    ? 'bg-[#0B1E6B] text-white'
                    : 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]'
                }`}
              >
                {p}
              </button>
            )
          )}
          <button
            type="button"
            onClick={() => changePage(page + 1)}
            disabled={page === pages}
            className={`${pageButton} gap-1 border-2 border-[#0B1E6B] bg-white pl-4 pr-3 text-[#0B1E6B] hover:bg-[#FFEAF4] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white`}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      )}
    </section>
    {activeWork && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[rgba(6,19,74,0.9)] p-4 sm:p-6" onMouseDown={e => { if (e.target === e.currentTarget) setActiveIndex(null); }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Video player" className="max-h-[94vh] w-full max-w-[1040px] overflow-y-auto">
        <div className="mb-3 flex items-center justify-between text-white"><span className="text-[13px] font-extrabold tracking-[1.2px] text-[#FF4FA3]">{activeWork.category.name} · {formatDate(activeWork.date)}</span><button type="button" onClick={() => setActiveIndex(null)} aria-label="Close video" className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-white/15 text-white"><X size={24}/></button></div>
        <div className="relative aspect-video overflow-hidden rounded-xl bg-[#06134a]">
          {activeWork.videoUrl && playerStarted ? embedded ? <iframe key={activeWork.id} title={activeWork.name} src={embedded} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full border-0"/> : <video key={activeWork.id} src={activeWork.videoUrl} poster={activeWork.imageUrl} controls autoPlay playsInline className="absolute inset-0 h-full w-full object-contain"/> : <button type="button" aria-label={`Play ${activeWork.name}`} onClick={() => setPlayerStarted(true)} className="group absolute inset-0 block h-full w-full cursor-pointer border-0 bg-[#06134a] p-0 text-left">
            <img src={activeWork.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover"/><span className="absolute inset-0 bg-[#0B1E6B]/35"/><span className="absolute left-1/2 top-1/2 flex h-[92px] w-[92px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF4FA3]"><Play className="h-[38px] w-[38px] fill-[#0B1E6B] text-[#0B1E6B]"/></span><span className="absolute bottom-[18px] left-6 right-6 flex items-center gap-3.5 text-[13px] font-bold text-white"><span>0:00</span><span className="h-1 flex-1 rounded-sm bg-white/30"/><span>{activeWork.duration}</span></span>
          </button>}
        </div>
        <div className="mt-[18px] flex flex-wrap items-start justify-between gap-x-8 gap-y-4 text-white"><div className="min-w-0 flex-[1_1_440px]"><h2 className="m-0 font-grotesque text-[32px] font-extrabold leading-[1.1]">{activeWork.name}</h2>{activeWork.shortDescription && <p className="mb-0 mt-2.5 text-[15px] leading-[1.65] text-[#FFD1E8]">{activeWork.shortDescription}</p>}</div><div className="flex gap-2.5"><button type="button" onClick={() => go(-1)} className="rounded-xl bg-white/15 px-5 py-3 text-sm font-extrabold">Previous</button><button type="button" onClick={() => go(1)} className="rounded-xl bg-[#FF4FA3] px-5 py-3 text-sm font-extrabold text-[#0B1E6B]">Next film</button></div></div>
      </div>
    </div>}
  </div>;
}
