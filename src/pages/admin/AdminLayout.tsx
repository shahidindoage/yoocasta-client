import { useEffect, useRef, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
  Users, Building2, Briefcase, Globe, MapPin,
  Languages, IdCard, Star, Settings, Folder, BarChart3,
  LogOut, Search, ChevronDown, UserCog, FileText, FileSignature, Mail, Menu, X,
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  key: string;
  icon: any;
  superOnly?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'People',
    items: [
      { label: 'Talents', path: '/admin/talents', key: 'talents', icon: Users },
      { label: 'Companies', path: '/admin/companies', key: 'companies', icon: Building2 },
      { label: 'Sub Admins', path: '/admin/sub-admins', key: 'sub-admins', icon: UserCog, superOnly: true },
    ],
  },
  {
    label: 'Jobs',
    items: [
      { label: 'Jobs', path: '/admin/jobs', key: 'jobs', icon: Briefcase },
      { label: 'Contracts', path: '/admin/contracts', key: 'contracts', icon: FileSignature },
    ],
  },
  {
    label: 'Master data',
    items: [
      { label: 'Country', path: '/admin/country', key: 'country', icon: Globe },
      { label: 'City', path: '/admin/city', key: 'city', icon: MapPin },
      { label: 'Language', path: '/admin/language', key: 'language', icon: Languages },
      { label: 'Nationality', path: '/admin/nationality', key: 'nationality', icon: IdCard },
      { label: 'Ethnicity', path: '/admin/ethnicity', key: 'ethnicity', icon: Star },
      { label: 'Category', path: '/admin/category', key: 'category', icon: Folder },
    ],
  },
  {
    label: 'Content',
    items: [
      { label: 'CMS', path: '/admin/cms', key: 'cms', icon: FileText },
      { label: 'Work', path: '/admin/work', key: 'work', icon: Settings },
      { label: 'Blogs', path: '/admin/blogs', key: 'work', icon: FileText },
      { label: 'Templates', path: '/admin/templates', key: 'templates', icon: Mail },
    ],
  },
];

const REPORT_ITEM: NavItem = { label: 'Report', path: '/admin/report', key: 'report', icon: BarChart3 };

const AdminLayout = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, clearAuth } = useAuthStore();
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelClose = () => {
    if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; }
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpenGroup(null), 250);
  };

  const isSuperAdmin = user?.adminRole === 'SUPER_ADMIN' || !user?.adminRole;
  const perms = user?.permissions || [];

  const canSee = (item: NavItem) =>
    item.superOnly ? isSuperAdmin : isSuperAdmin || perms.includes(item.key);

  const visibleGroups = NAV_GROUPS
    .map((g) => ({ ...g, items: g.items.filter(canSee) }))
    .filter((g) => g.items.length > 0);
  const showReport = canSee(REPORT_ITEM);
  const visibleItems = [
    ...visibleGroups.flatMap((g) => g.items),
    ...(showReport ? [REPORT_ITEM] : []),
  ];

  const isItemActive = (item: NavItem) =>
    pathname === item.path || pathname.startsWith(item.path + '/');
  const isGroupActive = (g: NavGroup) => g.items.some(isItemActive);

  useEffect(() => { setOpenGroup(null); setMobileOpen(false); }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const handleLogout = () => {
    clearAuth();
    navigate('/admin/login');
  };

  if (!isSuperAdmin && pathname !== '/admin' && !visibleItems.some(isItemActive)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-5 font-jakarta">
        <div className="w-full max-w-sm rounded-[28px] border-2 border-[#0B1E6B] bg-[#FFEAF4] p-8 text-center">
          <h2 className="m-0 font-grotesque text-[22px] font-extrabold text-[#0B1E6B]">Access Denied</h2>
          <p className="m-0 mt-2 text-sm font-bold text-[#4A5588]">You don't have permission to access this section.</p>
        </div>
      </div>
    );
  }

  const searchResults = query.trim()
    ? visibleItems.filter((i) => i.label.toLowerCase().includes(query.trim().toLowerCase()))
    : [];
  const displayName = user?.name || user?.firstName || 'Admin';

  return (
    <div className="flex min-h-screen flex-col bg-white font-jakarta text-[#0B1E6B]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0B1E6B]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-[18px] px-[clamp(16px,3vw,48px)] py-3">
          <Link to="/admin" className="inline-block rounded-[14px] bg-white px-3 py-1.5">
            <img src="/home/e15be7f44cd4811454b18aa067d22293.png" alt="Yoocasta admin" className="block h-[38px] w-auto" />
          </Link>

          <nav className="hidden flex-1 basis-[400px] flex-wrap gap-1 lg:flex">
            {visibleGroups.map((group) => {
              const active = isGroupActive(group);
              const open = openGroup === group.label;
              return (
                <span
                  key={group.label}
                  className="relative"
                  onMouseEnter={() => { cancelClose(); setOpenGroup(group.label); }}
                  onMouseLeave={scheduleClose}
                  onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpenGroup(null); }}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => { cancelClose(); setOpenGroup(group.label); }}
                    onFocus={() => { cancelClose(); setOpenGroup(group.label); }}
                    className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-colors ${
                      active || open
                        ? 'bg-[#FF4FA3] text-[#0B1E6B]'
                        : 'text-white hover:bg-white/10'
                    }`}
                  >
                    {group.label}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
                      strokeWidth={2}
                    />
                  </button>
                  {open && (
                    <div className="absolute left-0 top-full z-50 pt-2.5">
                      <div className="min-w-[230px] rounded-[22px] border-2 border-[#0B1E6B] bg-white p-2.5 text-[#0B1E6B] shadow-[0_18px_40px_rgba(11,30,107,0.25)]">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-2.5 rounded-[14px] px-3.5 py-2.5 text-sm font-bold transition-colors hover:bg-[#FFEAF4] ${
                              isItemActive(item) ? 'bg-[#FFEAF4]' : ''
                            }`}
                          >
                            <Icon className="h-[18px] w-[18px] shrink-0 text-[#C71E7B]" strokeWidth={2} />
                            {item.label}
                          </Link>
                        );
                      })}
                      </div>
                    </div>
                  )}
                </span>
              );
            })}

            {showReport && (
              <Link
                to="/admin/report"
                className={`rounded-full px-4 py-2.5 text-sm font-bold transition-colors ${
                  isItemActive(REPORT_ITEM)
                    ? 'bg-[#FF4FA3] text-[#0B1E6B]'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                Report
              </Link>
            )}
          </nav>

          <div className="hidden flex-wrap items-center gap-2.5 text-white lg:flex">
            <div className="relative">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchResults[0]) {
                    navigate(searchResults[0].path);
                    setQuery('');
                  }
                }}
              >
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white" strokeWidth={2} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search admin"
                  aria-label="Search admin"
                  className="w-[170px] rounded-full bg-white/15 py-[9px] pl-10 pr-4 text-sm text-white outline-none transition-colors placeholder:text-white/70 focus:bg-white/25"
                />
              </form>
              {query.trim() && (
                <div className="absolute right-0 top-[52px] z-50 w-[260px] rounded-[22px] border-2 border-[#0B1E6B] bg-white p-2.5 text-[#0B1E6B] shadow-[0_18px_40px_rgba(11,30,107,0.25)]">
                  {searchResults.length === 0 ? (
                    <p className="m-0 px-3.5 py-2.5 text-sm font-bold text-[#4A5588]">No matches</p>
                  ) : (
                    searchResults.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setQuery('')}
                          className="flex items-center gap-2.5 rounded-[14px] px-3.5 py-2.5 text-sm font-bold transition-colors hover:bg-[#FFEAF4]"
                        >
                          <Icon className="h-[18px] w-[18px] shrink-0 text-[#C71E7B]" strokeWidth={2} />
                          {item.label}
                        </Link>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <span className="flex items-center gap-2 text-sm font-bold">
              <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#FF4FA3] text-sm font-extrabold text-[#0B1E6B]">
                {displayName.charAt(0).toUpperCase()}
              </span>
              {displayName}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-white/40 px-3 py-2 text-sm font-bold text-white transition hover:bg-white/10"
            >
              <LogOut className="h-4 w-4" strokeWidth={2} />
              Logout
            </button>
          </div>

          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className="ml-auto flex cursor-pointer items-center gap-2 rounded-full border-2 border-white/40 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/10 lg:hidden"
          >
            <Menu className="h-5 w-5" strokeWidth={2.2} />
            Menu
          </button>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1">
        <div className={pathname === '/admin' || pathname.startsWith('/admin/talents') || pathname.startsWith('/admin/companies') || pathname.startsWith('/admin/sub-admins') || pathname.startsWith('/admin/talents') || pathname.startsWith('/admin/jobs') ? '' : 'p-6'}>
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="mx-auto w-full max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-9 pt-6 text-[13px] text-[#4A5588]">
        COPYRIGHT YOOCASTA © 2026
      </footer>

      {/* Mobile drawer overlay */}
      <div
        aria-hidden={!mobileOpen}
        onClick={() => setMobileOpen(false)}
        className={"fixed inset-0 z-50 bg-[rgba(6,18,74,0.7)] transition-opacity duration-300 lg:hidden " + (mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0')}
      />
      {/* Mobile drawer */}
      <aside
        aria-label="Admin menu"
        className={"fixed inset-y-0 left-0 z-50 flex w-[300px] max-w-[85vw] flex-col overflow-y-auto bg-white p-5 shadow-2xl transition-transform duration-300 lg:hidden " + (mobileOpen ? 'translate-x-0' : '-translate-x-full')}
      >
        <div className="flex items-center justify-between gap-3">
          <Link to="/admin" onClick={() => setMobileOpen(false)} className="inline-block rounded-[12px] border-2 border-[#0B1E6B] bg-white px-2.5 py-1">
            <img src="/home/e15be7f44cd4811454b18aa067d22293.png" alt="Yoocasta admin" className="block h-8 w-auto" />
          </Link>
          <button type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)} className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="relative mt-5">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5588]" strokeWidth={2.2} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search admin" aria-label="Search admin" className="w-full rounded-full border-2 border-[#0B1E6B] bg-white py-2.5 pl-10 pr-4 text-sm font-bold text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/60 focus:border-[#FF4FA3]" />
        </div>
        {query.trim() ? (
          <nav className="mt-4 space-y-1">
            {searchResults.length === 0 ? (
              <p className="m-0 px-3 py-2.5 text-sm font-bold text-[#4A5588]">No matches</p>
            ) : searchResults.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.path} to={item.path} onClick={() => { setQuery(''); setMobileOpen(false); }} className="flex items-center gap-2.5 rounded-[14px] px-3.5 py-2.5 text-sm font-bold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]">
                  <Icon className="h-[18px] w-[18px] shrink-0 text-[#C71E7B]" strokeWidth={2} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        ) : (
          <nav className="mt-4 flex-1 space-y-1">
            {visibleGroups.map((group) => {
              const active = isGroupActive(group);
              const open = mobileGroup === group.label || (mobileGroup === null && active);
              return (
                <div key={group.label}>
                  <button type="button" aria-expanded={open} onClick={() => setMobileGroup(open ? group.label + '-closed' : group.label)} className={"flex w-full cursor-pointer items-center justify-between rounded-[14px] px-3.5 py-3 font-grotesque text-[17px] font-extrabold transition-colors " + (active ? 'text-[#C71E7B]' : 'text-[#0B1E6B] hover:bg-[#FFEAF4]')}>
                    {group.label}
                    <ChevronDown className={"h-4 w-4 transition-transform " + (open ? 'rotate-180' : '')} strokeWidth={2.2} />
                  </button>
                  {open && (
                    <div className="mb-1.5 mt-1 space-y-1 pl-2">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)} className={"flex items-center gap-2.5 rounded-[14px] px-3.5 py-2.5 text-sm font-bold transition-colors hover:bg-[#FFEAF4] " + (isItemActive(item) ? 'bg-[#FFEAF4] text-[#0B1E6B]' : 'text-[#0B1E6B]')}>
                            <Icon className="h-[18px] w-[18px] shrink-0 text-[#C71E7B]" strokeWidth={2} />
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            {showReport && (
              <Link to="/admin/report" onClick={() => setMobileOpen(false)} className={"flex items-center gap-2.5 rounded-[14px] px-3.5 py-3 font-grotesque text-[17px] font-extrabold transition-colors hover:bg-[#FFEAF4] " + (isItemActive(REPORT_ITEM) ? 'bg-[#FFEAF4] text-[#C71E7B]' : 'text-[#0B1E6B]')}>
                <BarChart3 className="h-[18px] w-[18px] shrink-0 text-[#C71E7B]" strokeWidth={2} />
                Report
              </Link>
            )}
          </nav>
        )}
        <div className="mt-6 border-t border-[#0B1E6B]/10 pt-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#FF4FA3] font-grotesque text-base font-extrabold text-[#0B1E6B]">{displayName.charAt(0).toUpperCase()}</span>
            <div className="min-w-0">
              <p className="m-0 truncate text-sm font-extrabold text-[#0B1E6B]">{displayName}</p>
              <p className="m-0 text-[11px] font-extrabold uppercase tracking-[1px] text-[#4A5588]">{isSuperAdmin ? 'Super Admin' : 'Sub Admin'}</p>
            </div>
          </div>
          <button type="button" onClick={handleLogout} className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white py-3 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]">
            <LogOut className="h-4 w-4 text-[#C71E7B]" strokeWidth={2.2} />
            Logout
          </button>
        </div>
      </aside>
    </div>
  );
};

export default AdminLayout;
