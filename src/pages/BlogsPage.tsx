import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

interface BlogPost {
  id: number;
  categoryId: number | null;
  category: string;
  title: string;
  description: string;
  date: string;
  image: string;
}

const CATEGORIES: Record<number, string> = {
  1: 'Actors & Extras',
  3: 'Dancers',
  11: 'MC/RJ/VJ/Voice Over',
};

const PAGE_SIZE = 9;

const pillClass =
  'inline-flex cursor-pointer items-center rounded-full border-2 border-[#0B1E6B] px-5 py-2.5 text-[14px] font-extrabold transition-colors';
const pageButton =
  'inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full px-3 font-extrabold transition-colors';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const stripHtml = (html: string) => (html || '').replace(new RegExp('<[^>]*>', 'g'), ' ').replace(/\s+/g, ' ').trim();

// Page numbers with gaps: 1 … 4 5 6 … 20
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

export default function BlogsPage() {
  const blogsCacheKey = (cat: number | null, pg: number) => `blogs_page_${cat ?? 'all'}_${pg}`;
  const [cms, setCms] = useState<{ metaTitle?: string; metaDescription?: string; pageHeading?: string; pageDescription?: string }>({});
  const [blogs, setBlogs] = useState<BlogPost[]>(() => {
    try {
      const cached = sessionStorage.getItem(blogsCacheKey(null, 1));
      if (cached) return JSON.parse(cached);
    } catch {}
    return [];
  });
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [loading, setLoading] = useState(() => {
    try { return !sessionStorage.getItem(blogsCacheKey(null, 1)); } catch { return true; }
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(() => {
    try {
      const cached = sessionStorage.getItem(`blogs_pagination_all_1`);
      if (cached) return JSON.parse(cached);
    } catch {}
    return 1;
  });
  const gridRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let active = true;
    api.get('/cms/blogs')
      .then((res) => {
        if (!active || !res.data?.success || !res.data?.data) return;
        const d = res.data.data;
        setCms(d);
        if (d.metaTitle) document.title = d.metaTitle;
        if (d.metaDescription) {
          let meta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
          if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'description';
            document.head.appendChild(meta);
          }
          meta.content = d.metaDescription;
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const fetchBlogs = async () => {
      if (!sessionStorage.getItem(blogsCacheKey(selectedCategory, page))) setLoading(true);
      try {
        const params: any = { page, limit: PAGE_SIZE };
        if (selectedCategory) params.categoryId = selectedCategory;
        const res = await api.get('/blogs', { params });
        if (res.data?.success && res.data?.data?.blogs) {
          const data = res.data.data.blogs;
          const pages = res.data.data.pagination?.totalPages || 1;
          setBlogs(data);
          setTotalPages(pages);
          sessionStorage.setItem(blogsCacheKey(selectedCategory, page), JSON.stringify(data));
          sessionStorage.setItem(`blogs_pagination_${selectedCategory ?? 'all'}_${page}`, JSON.stringify(pages));
        }
      } catch {
        setBlogs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, [selectedCategory, page]);

  const getImageUrl = (image: string) => {
    if (!image) return 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=650';
    if (image.startsWith('http')) return image;
    return `https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/images/blogs/${image}`;
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString('en-GB', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const pickCategory = (id: number | null) => {
    setSelectedCategory(id);
    setPage(1);
  };

  const goToPage = (next: number) => {
    if (next < 1 || next > totalPages || next === page) return;
    setPage(next);
    gridRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  const categoryEntries = Object.entries(CATEGORIES).map(([id, name]) => ({
    id: Number(id),
    name,
  }));

  return (
    <div className="overflow-x-clip bg-white font-jakarta text-[#0B1E6B]" style={{ minHeight: '100vh' }}>
      <style>{`
        @keyframes blshimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
        .bl-shimmer { background: linear-gradient(90deg, #FFEAF4 25%, #FFD1E8 50%, #FFEAF4 75%); background-size: 200% 100%; animation: blshimmer 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .bl-shimmer { animation: none; } }
      `}</style>

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#0B1E6B]">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-5 pb-20 pt-12 sm:px-8 lg:px-20 lg:pt-16">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Our blogs</div>
          <h1 className="m-0 mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
            {cms.pageHeading || 'Campaigns we cast.'}
          </h1>
          <p className="m-0 mt-[18px] max-w-[620px] text-[16px] leading-[1.6] text-white sm:text-[18px]">
            {cms.pageDescription || 'A look at the brands and productions our talents have starred in.'}
          </p>
        </div>
      </section>

      {/* CATEGORY FILTER + ARTICLES */}
      <section ref={gridRef} aria-busy={loading} className="scroll-mt-28 pb-24 pt-11">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-20">
          <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => pickCategory(null)}
              aria-pressed={selectedCategory === null}
              className={`${pillClass} ${selectedCategory === null ? 'bg-[#0B1E6B] text-white' : 'bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]'}`}
            >
              All work
            </button>
            {categoryEntries.map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => pickCategory(cat.id)}
                aria-pressed={selectedCategory === cat.id}
                className={`${pillClass} ${selectedCategory === cat.id ? 'bg-[#0B1E6B] text-white' : 'bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="mt-9 grid gap-[26px]" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(340px, 100%), 1fr))' }}>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} aria-hidden="true" className="overflow-hidden rounded-[28px] border-2 border-[#0B1E6B]/15 bg-white">
                  <div className="bl-shimmer h-[210px]" />
                  <div className="space-y-3.5 px-6 pb-[26px] pt-[22px]">
                    <div className="bl-shimmer h-7 w-1/2 rounded-full" />
                    <div className="bl-shimmer h-7 w-5/6 rounded-full" />
                    <div className="bl-shimmer h-16 w-full rounded-2xl" />
                  </div>
                </div>
              ))
            ) : blogs.length === 0 ? (
              <div className="rounded-[28px] bg-[#FFEAF4] px-7 py-12 text-center" style={{ gridColumn: '1 / -1' }}>
                <div className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">Nothing here yet</div>
                <p className="m-0 mt-2 text-[15px] text-[#4A5588]">
                  {selectedCategory === null
                    ? 'New work will appear here as soon as it is published.'
                    : 'No articles in this category yet. Try another category or view all work.'}
                </p>
                {selectedCategory !== null && (
                  <button
                    type="button"
                    onClick={() => pickCategory(null)}
                    className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border-0 bg-[#FF4FA3] px-5 py-3 text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                  >
                    View all work
                  </button>
                )}
              </div>
            ) : (
              blogs.map((blog) => (
                <article
                  key={blog.id}
                  className="group relative flex min-w-0 flex-col overflow-hidden rounded-[28px] border-2 border-[#0B1E6B] bg-white transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-2 hover:shadow-[0_18px_34px_rgba(11,30,107,0.28)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <div className="h-[210px] shrink-0 bg-[#0B1E6B]">
                    <img
                      src={getImageUrl(blog.image)}
                      alt={blog.title || 'Article photo'}
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                    />
                  </div>

                  <div className="flex flex-1 flex-col px-6 pb-[26px] pt-[22px]">
                    <div className="flex flex-wrap items-center gap-2.5 text-[12px] font-extrabold">
                      <span className="rounded-full bg-[#FFEAF4] px-3 py-1.5 text-[#C71E7B]">{blog.category}</span>
                      {blog.date && <span className="text-[#4A5588]">{formatDate(blog.date)}</span>}
                    </div>
                    <h3 className="m-0 mt-3.5 font-grotesque text-[22px] font-extrabold leading-[1.2] text-[#0B1E6B]">
                      {/* The link stretches over the whole card, so the card itself is clickable. */}
                      <Link
                        to={`/blogs/${blog.id}`}
                        className="text-[#0B1E6B] no-underline outline-none transition-colors after:absolute after:inset-0 after:rounded-[26px] hover:text-[#C71E7B] focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-[#C71E7B]"
                      >
                        {blog.title || 'Untitled'}
                      </Link>
                    </h3>
                    {stripHtml(blog.description) && (
                      <p className="m-0 mt-2.5 line-clamp-3 text-[14px] leading-[1.6] text-[#4A5588]">{stripHtml(blog.description)}</p>
                    )}
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-[18px] font-extrabold text-[#C71E7B] transition-colors group-hover:text-[#0B1E6B]">
                      Read more
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.6} />
                    </span>
                  </div>
                </article>
              ))
            )}
          </div>

          {!loading && blogs.length > 0 && totalPages > 1 && (
            <nav aria-label="Article pages" className="mt-12 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => goToPage(page - 1)}
                disabled={page === 1}
                className={`${pageButton} gap-1 border-2 border-[#0B1E6B] bg-white pl-3 pr-4 text-[#0B1E6B] hover:bg-[#FFEAF4] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white`}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              {pageList(page, totalPages).map((p, i) =>
                p === 'gap' ? (
                  <span key={`gap-${i}`} aria-hidden="true" className="px-1 font-extrabold text-[#4A5588]">…</span>
                ) : (
                  <button
                    type="button"
                    key={p}
                    onClick={() => goToPage(p)}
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
                onClick={() => goToPage(page + 1)}
                disabled={page === totalPages}
                className={`${pageButton} gap-1 border-2 border-[#0B1E6B] bg-white pl-4 pr-3 text-[#0B1E6B] hover:bg-[#FFEAF4] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white`}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </div>
      </section>
    </div>
  );
}
