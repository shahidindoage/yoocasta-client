import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ChevronRight, FileText, LayoutGrid, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { getTalents, getAdminBlogs, getAdminCountries, getEmailTemplates } from '../../api/admin.api';

const fmt = (n: number | null) => (n == null ? '—' : n.toLocaleString('en-US'));

export default function AdminHome() {
  const { user } = useAuthStore();
  const isSuperAdmin = user?.adminRole === 'SUPER_ADMIN' || !user?.adminRole;
  const perms = user?.permissions || [];
  const can = (key: string) => isSuperAdmin || perms.includes(key);

  const [talents, setTalents] = useState<number | null>(null);
  const [works, setWorks] = useState<number | null>(null);
  const [countries, setCountries] = useState<number | null>(null);
  const [templates, setTemplates] = useState<number | null>(null);

  useEffect(() => {
    if (can('talents')) {
      getTalents(1, 1)
        .then(res => setTalents(res.data.data.pagination.total))
        .catch(() => {});
    }
    if (can('work')) {
      getAdminBlogs(1, 1)
        .then(res => setWorks(res.data.data.pagination.total))
        .catch(() => {});
    }
    if (can('country')) {
      getAdminCountries(1, 1)
        .then(res => setCountries(res.data.data.pagination.total))
        .catch(() => {});
    }
    if (can('templates')) {
      getEmailTemplates()
        .then(res => setTemplates((res.data.data || []).length))
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const firstName = (user?.name || user?.firstName || 'Admin').split(' ')[0];

  const statCards = [
    ...(can('talents') ? [{
      to: '/admin/talents', label: 'Talents', value: talents,
      className: 'bg-[#0B1E6B] text-white',
    }] : []),
    ...(can('work') ? [{
      to: '/admin/work', label: 'Works', value: works,
      className: 'bg-[#FF4FA3] text-[#0B1E6B]',
    }] : []),
    ...(can('country') ? [{
      to: '/admin/country', label: 'Countries', value: countries,
      className: 'bg-[#FFEAF4] text-[#0B1E6B]',
    }] : []),
    ...(can('templates') ? [{
      to: '/admin/templates', label: 'Email templates', value: templates,
      className: 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B]',
    }] : []),
  ];

  const attentionRows = [
    ...(can('companies') ? [{ to: '/admin/companies', label: 'Companies waiting to be verified' }] : []),
    ...(can('jobs') ? [{ to: '/admin/jobs', label: 'Jobs waiting for review' }] : []),
    ...(can('contracts') ? [{ to: '/admin/contracts', label: 'Contracts expiring soon' }] : []),
  ];

  const quickActions = [
    ...(isSuperAdmin ? [{
      to: '/admin/sub-admins', label: 'Add sub admin', Icon: ShieldCheck,
    }] : []),
    ...(can('contracts') ? [{
      to: '/admin/contracts/create', label: 'Create contract', Icon: FileText,
    }] : []),
    ...(can('work') ? [{
      to: '/admin/work', label: 'Add work', Icon: Camera,
    }] : []),
    ...(can('cms') ? [{
      to: '/admin/cms', label: 'Edit CMS pages', Icon: LayoutGrid,
    }] : []),
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pt-9 font-jakarta text-[#0B1E6B]">
      <h1 className="m-0 font-grotesque text-[clamp(34px,4vw,52px)] font-extrabold leading-none tracking-[-1.5px]">
        Welcome back, {firstName}
      </h1>
      <p className="mt-2 text-[17px] text-[#4A5588]">
        Everything you manage, in one place. Use the menu above to jump to any section.
      </p>

      {/* Stats */}
      <div className="mt-7 flex flex-wrap gap-4">
        {statCards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className={`flex-[1_1_220px] rounded-[28px] p-[26px] transition-transform duration-200 hover:-translate-y-1 ${card.className}`}
          >
            <div className="text-[13px] font-extrabold opacity-85">{card.label}</div>
            <div className="mt-2 font-grotesque text-[46px] font-extrabold leading-none">{fmt(card.value)}</div>
          </Link>
        ))}
      </div>

      <div className="mt-7 flex flex-wrap items-start gap-6">
        {/* Needs attention */}
        {attentionRows.length > 0 && (
          <div className="flex-[1_1_440px] overflow-hidden rounded-[28px] border-2 border-[#0B1E6B]">
            <div className="bg-[#0B1E6B] px-5 py-4 font-grotesque text-[20px] font-extrabold text-white">
              Needs your attention
            </div>
            {attentionRows.map((row) => (
              <Link
                key={row.label}
                to={row.to}
                className="flex items-center justify-between gap-3 border-t border-[#0B1E6B]/13 px-5 py-4 font-bold transition-colors hover:bg-[#FFEAF4]"
              >
                <span>{row.label}</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#0B1E6B]" strokeWidth={2} />
              </Link>
            ))}
          </div>
        )}

        {/* Quick actions */}
        {quickActions.length > 0 && (
          <div className="flex flex-[1_1_360px] flex-col gap-3">
            <div className="font-grotesque text-[20px] font-extrabold">Quick actions</div>
            {quickActions.map((action) => (
              <Link
                key={action.label}
                to={action.to}
                className="flex items-center gap-3 rounded-[22px] border-2 border-[#0B1E6B] px-5 py-4 font-extrabold transition-colors hover:bg-[#FFEAF4]"
              >
                <action.Icon className="h-[22px] w-[22px] shrink-0 text-[#C71E7B]" strokeWidth={2} />
                {action.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
