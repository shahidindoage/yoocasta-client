import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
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

const articleBodyClass = [
  '[&_p]:m-0 [&_p]:mt-4 [&_p]:text-[16px] [&_p]:leading-[1.75] [&_p]:text-[#4A5588]',
  '[&_h1]:m-0 [&_h1]:mt-9 [&_h1]:font-grotesque [&_h1]:text-[28px] [&_h1]:font-extrabold [&_h1]:leading-tight [&_h1]:text-[#0B1E6B]',
  '[&_h2]:m-0 [&_h2]:mt-9 [&_h2]:font-grotesque [&_h2]:text-[26px] [&_h2]:font-extrabold [&_h2]:leading-tight [&_h2]:text-[#0B1E6B]',
  '[&_h3]:m-0 [&_h3]:mt-8 [&_h3]:font-grotesque [&_h3]:text-[22px] [&_h3]:font-extrabold [&_h3]:leading-tight [&_h3]:text-[#0B1E6B]',
  '[&_h4]:m-0 [&_h4]:mt-7 [&_h4]:text-[14px] [&_h4]:font-extrabold [&_h4]:uppercase [&_h4]:tracking-[1.2px] [&_h4]:text-[#C71E7B]',
  '[&_ul]:m-0 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6',
  '[&_ol]:m-0 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-6',
  '[&_li]:text-[16px] [&_li]:leading-[1.7] [&_li]:text-[#4A5588]',
  '[&_a]:font-bold [&_a]:text-[#C71E7B] [&_a]:underline',
  '[&_strong]:font-extrabold [&_strong]:text-[#0B1E6B]',
  '[&_blockquote]:m-0 [&_blockquote]:mt-5 [&_blockquote]:rounded-2xl [&_blockquote]:border-l-4 [&_blockquote]:border-[#FF4FA3] [&_blockquote]:bg-[#FFEAF4] [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:font-semibold [&_blockquote]:text-[#0B1E6B]',
  '[&_img]:mt-5 [&_img]:rounded-[20px]',
  '[&_iframe]:mt-5 [&_iframe]:aspect-video [&_iframe]:w-full [&_iframe]:rounded-[20px]',
  '[&_pre]:mt-5 [&_pre]:overflow-x-auto [&_pre]:rounded-2xl [&_pre]:bg-[#0B1E6B] [&_pre]:p-5 [&_pre]:text-[13px] [&_pre]:text-white',
].join(' ');

export default function BlogDetailsPage() {
  const { blogId } = useParams<{ blogId: string }>();
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [relatedBlogs, setRelatedBlogs] = useState<BlogPost[]>([]);
  const [prevBlog, setPrevBlog] = useState<BlogPost | null>(null);
  const [nextBlog, setNextBlog] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!blogId) return;
    fetchBlogData(parseInt(blogId));
  }, [blogId]);

  const fetchBlogData = async (id: number) => {
    setLoading(true);
    try {
      const [blogRes, allRes] = await Promise.all([
        api.get(`/blogs/${id}`),
        api.get('/blogs', { params: { limit: 100 } }),
      ]);

      if (blogRes.data?.success && blogRes.data?.data) {
        setBlog(blogRes.data.data);
      }

      if (allRes.data?.success && allRes.data?.data?.blogs) {
        const blogs: BlogPost[] = allRes.data.data.blogs;

        const currentIndex = blogs.findIndex((b) => b.id === id);
        setPrevBlog(currentIndex > 0 ? blogs[currentIndex - 1] : null);
        setNextBlog(currentIndex >= 0 && currentIndex < blogs.length - 1 ? blogs[currentIndex + 1] : null);

        const current = blogs.find((b) => b.id === id);
        if (current?.categoryId) {
          setRelatedBlogs(blogs.filter((b) => b.categoryId === current.categoryId && b.id !== id).slice(0, 4));
        } else {
          setRelatedBlogs(blogs.filter((b) => b.id !== id).slice(0, 4));
        }
      }
    } catch {
      setBlog(null);
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (image: string) => {
    if (!image) return 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=650';
    if (image.startsWith('http')) return image;
    return `https://pub-9a6daccdd56649a4bb690162026e4c5d.r2.dev/images/blogs/${image}`;
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div className="overflow-x-clip bg-white font-jakarta text-[#0B1E6B]" style={{ minHeight: '100vh' }}>
        <section className="relative overflow-hidden bg-[#0B1E6B]">
          <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
          <div className="relative mx-auto max-w-[1440px] px-5 pb-20 pt-12 sm:px-8 lg:px-20 lg:pt-16">
            <div className="h-4 w-28 animate-pulse rounded-full bg-white/20" />
            <div className="mt-5 h-10 w-3/4 animate-pulse rounded-2xl bg-white/20 sm:h-14" />
          </div>
        </section>
        <div className="mx-auto max-w-[1440px] animate-pulse px-5 py-16 sm:px-8 lg:px-20">
          <div className="aspect-video w-full rounded-[28px] bg-[#FFEAF4]" />
          <div className="mt-8 space-y-3">
            <div className="h-4 w-full rounded bg-[#FFEAF4]" />
            <div className="h-4 w-11/12 rounded bg-[#FFEAF4]" />
            <div className="h-4 w-2/3 rounded bg-[#FFEAF4]" />
          </div>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="overflow-x-clip bg-white font-jakarta text-[#0B1E6B]" style={{ minHeight: '100vh' }}>
        <section className="relative overflow-hidden bg-[#0B1E6B]">
          <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
          <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
          <div className="relative mx-auto max-w-[1440px] px-5 pb-20 pt-12 sm:px-8 lg:px-20 lg:pt-16">
            <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Our blogs</div>
            <h1 className="m-0 mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px]">
              Article not found.
            </h1>
          </div>
        </section>
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-20">
          <div className="rounded-[28px] bg-[#FFEAF4] px-7 py-12 text-center">
            <p className="m-0 text-[16px] text-[#4A5588]">The article you are looking for may have been moved or removed.</p>
            <Link
              to="/blogs"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3 text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
            >
              <ChevronLeft className="h-4 w-4" /> Back to Our Blogs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-clip bg-white font-jakarta text-[#0B1E6B]" style={{ minHeight: '100vh' }}>
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#0B1E6B]">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-5 pb-20 pt-12 sm:px-8 lg:px-20 lg:pt-16">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Our blogs</div>
          <h1 className="m-0 mt-3 max-w-[900px] font-grotesque text-[32px] font-extrabold leading-[1.08] tracking-[-1.5px] text-white sm:text-[44px] lg:text-[56px]">
            {blog.title}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-[13px] font-extrabold">
            {blog.category && (
              <span className="rounded-full bg-[#FF4FA3] px-3 py-1.5 text-[#0B1E6B]">{blog.category}</span>
            )}
            {blog.date && (
              <span className="inline-flex items-center gap-1.5 text-white/70">
                <Calendar className="h-3.5 w-3.5" /> {formatDate(blog.date)}
              </span>
            )}
            <span className="text-white/70">Posted by Admin</span>
          </div>
        </div>
      </section>

      {/* ARTICLE + SIDEBAR */}
      <section className="pb-24 pt-12">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-20">
          <Link
            to="/blogs"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#0B1E6B] px-4 py-2 text-[13px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
          >
            <ChevronLeft className="h-4 w-4" /> Back to Our Blogs
          </Link>

          <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-3">
            {/* Main content */}
            <div className="min-w-0 lg:col-span-2">
              <div className="aspect-video w-full overflow-hidden rounded-[28px] border-2 border-[#0B1E6B] bg-[#FFEAF4]">
                <img
                  src={getImageUrl(blog.image)}
                  alt={blog.title}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <article className={`mt-8 ${articleBodyClass}`}>
                <ContentView html={blog.description} />
              </article>

              {/* Previous / Next */}
              <div className="mt-10 flex items-center justify-between gap-4 border-t-2 border-[#0B1E6B]/10 pt-8">
                {prevBlog ? (
                  <Link
                    to={`/blogs/${prevBlog.id}`}
                    className="group flex max-w-[48%] items-center gap-2 rounded-2xl border-2 border-[#0B1E6B] px-4 py-3 text-[14px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                  >
                    <ChevronLeft className="h-4 w-4 shrink-0" />
                    <span className="truncate">{prevBlog.title}</span>
                  </Link>
                ) : <div />}
                {nextBlog ? (
                  <Link
                    to={`/blogs/${nextBlog.id}`}
                    className="group ml-auto flex max-w-[48%] items-center gap-2 rounded-2xl border-2 border-[#0B1E6B] px-4 py-3 text-right text-[14px] font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
                  >
                    <span className="truncate">{nextBlog.title}</span>
                    <ChevronRight className="h-4 w-4 shrink-0" />
                  </Link>
                ) : <div />}
              </div>
            </div>

            {/* Sidebar */}
            <aside className="min-w-0">
              <h3 className="m-0 font-grotesque text-[24px] font-extrabold text-[#0B1E6B]">Related articles</h3>
              {relatedBlogs.length === 0 ? (
                <p className="mt-3 text-[15px] text-[#4A5588]">No related articles.</p>
              ) : (
                <div className="mt-5 space-y-4">
                  {relatedBlogs.map((related) => (
                    <Link
                      key={related.id}
                      to={`/blogs/${related.id}`}
                      className="group flex gap-4 rounded-[24px] border-2 border-[#0B1E6B] bg-white p-4 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(11,30,107,0.22)]"
                    >
                      <div className="h-[88px] w-[88px] shrink-0 overflow-hidden rounded-2xl bg-[#FFEAF4]">
                        <img
                          src={getImageUrl(related.image)}
                          alt={related.title}
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                        />
                      </div>
                      <div className="min-w-0">
                        {related.category && (
                          <span className="inline-block rounded-full bg-[#FFEAF4] px-2.5 py-1 text-[11px] font-extrabold text-[#C71E7B]">
                            {related.category}
                          </span>
                        )}
                        <h4 className="mt-2 line-clamp-2 font-grotesque text-[16px] font-extrabold leading-tight text-[#0B1E6B] transition-colors group-hover:text-[#C71E7B]">
                          {related.title}
                        </h4>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              <Link
                to="/blogs"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF4FA3] px-6 py-3.5 text-[15px] font-extrabold text-[#0B1E6B] transition hover:brightness-95"
              >
                Browse all articles
              </Link>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}

function ContentView({ html }: { html: string }) {
  const sanitized = sanitizeContent(html);
  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />;
}

function sanitizeContent(html: string): string {
  if (!html) return '';
  if (typeof window === 'undefined') return html;
  const allowedTags = ['p', 'br', 'b', 'i', 'u', 'strong', 'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'img', 'iframe', 'blockquote', 'pre', 'code', 'span', 'div', 'table', 'thead', 'tbody', 'tr', 'th', 'td'];
  const div = document.createElement('div');
  div.innerHTML = html;
  const nodes = div.querySelectorAll('*');
  nodes.forEach((el) => {
    const tag = el.tagName.toLowerCase();
    if (!allowedTags.includes(tag)) {
      el.replaceWith(...Array.from(el.childNodes));
      return;
    }
    if (tag === 'iframe') {
      let src = (el as HTMLIFrameElement).getAttribute('src') || '';
      if (!src.startsWith('https://') && !src.startsWith('http://')) {
        src = 'https:' + src;
      }
      (el as HTMLIFrameElement).setAttribute('src', src);
      (el as HTMLIFrameElement).setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
      (el as HTMLIFrameElement).setAttribute('loading', 'lazy');
      (el as HTMLIFrameElement).setAttribute('title', 'YouTube video player');
      (el as HTMLIFrameElement).setAttribute('style', 'width:100%;aspect-ratio:16/9;border-radius:12px;border:none;');
      (el as HTMLIFrameElement).setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
    }
    if (tag === 'a') {
      (el as HTMLAnchorElement).setAttribute('target', '_blank');
      (el as HTMLAnchorElement).setAttribute('rel', 'noopener noreferrer');
    }
    if (tag === 'img') {
      (el as HTMLImageElement).setAttribute('loading', 'lazy');
      (el as HTMLImageElement).setAttribute('style', 'max-width:100%;border-radius:12px;');
    }
  });
  return div.innerHTML;
}
