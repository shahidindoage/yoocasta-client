import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getAdminJobById, adminUpdateJob, adminAddRole, adminUpdateRole, getActiveCompanies, uploadAdminJobImage } from '../../api/admin.api';
import { getJobOptions } from '../../api/job.api';
import { ArrowLeft, Upload } from 'lucide-react';
import HtmlEditor from '../../components/HtmlEditor';
import RolesStep from '../recruiter/post-job/RolesStep';

const cardClass = 'rounded-[28px] bg-[#FFEAF4] p-6 sm:px-7 sm:py-[26px]';
const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';

const AdminJobEdit = () => {
  const parseJsonArray = (val: string | null | undefined | any[]): string[] => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [options, setOptions] = useState<any>({ categories: [], projectTypes: [], cities: [] });
  const [companies, setCompanies] = useState<any[]>([]);
  const [companyId, setCompanyId] = useState('');

  const [form, setForm] = useState<any>({ castingDates: [], shootingDates: [] });
  const [roles, setRoles] = useState<any[]>([]);
  const [imageUploading, setImageUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setCastingDateWarn('Please select an image file'); return; }
    setImageUploading(true);
    try {
      const formData = new FormData();
      formData.append('jobImage', file);
      const res = await uploadAdminJobImage(formData);
      setForm((prev: any) => ({ ...prev, image: res.data.data.url }));
    } catch {
      setCastingDateWarn('Image upload failed');
    } finally {
      setImageUploading(false);
    }
  };

  const [castingDateWarn, setCastingDateWarn] = useState('');
  const [shootingDateWarn, setShootingDateWarn] = useState('');

  useEffect(() => {
    getJobOptions().then((res) => setOptions(res.data.data || res.data)).catch(() => {});
    getActiveCompanies().then((res) => setCompanies(res.data.data || [])).catch(() => {});
    if (!id) return;
    setLoading(true);
    getAdminJobById(id)
      .then((res) => {
        const job = res.data.data;
        setForm({
          title: job.title || '',
          subTitle: job.subTitle || '',
          description: job.description || '',
          usage: job.usage || '',
          categoryId: job.categoryId || '',
          projectTypeId: job.projectTypeId || '',
          paymentInfo: job.paymentInfo || '',
          castingCountryId: job.castingCity?.countryId || job.castingCity?.country?.id || '',
          castingCityId: job.castingCityId || '',
          shootingCountryId: job.shootingCity?.countryId || job.shootingCity?.country?.id || '',
          shootingCityId: job.shootingCityId || '',
          lastDateToApply: job.lastDateToApply || '',
          castingDates: job.castingDates ? (typeof job.castingDates === 'string' ? JSON.parse(job.castingDates) : job.castingDates) : [],
          shootingDates: job.shootingDates ? (typeof job.shootingDates === 'string' ? JSON.parse(job.shootingDates) : job.shootingDates) : [],
          image: job.image || '',
        });
        setCompanyId(job.company?.userId || '');
        setRoles(job.roles || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (field: string, value: any) => {
    setForm((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleAddCastingDate = () => {
    const input = document.getElementById('editCastingDate') as HTMLInputElement;
    const val = input?.value;
    if (!val) return;
    if (form.lastDateToApply && new Date(val) <= new Date(form.lastDateToApply)) {
      setCastingDateWarn('Casting Date must be after the Last Date To Apply.');
      return;
    }
    setCastingDateWarn('');
    if (!form.castingDates.includes(val)) {
      setForm((prev: any) => ({ ...prev, castingDates: [...prev.castingDates, val] }));
    }
    input.value = '';
  };

  const handleAddShootingDate = () => {
    const input = document.getElementById('editShootingDate') as HTMLInputElement;
    const val = input?.value;
    if (!val) return;
    if (form.lastDateToApply && new Date(val) <= new Date(form.lastDateToApply)) {
      setShootingDateWarn('Shoot Date must be after the Last Date To Apply.');
      return;
    }
    setShootingDateWarn('');
    if (!form.shootingDates.includes(val)) {
      setForm((prev: any) => ({ ...prev, shootingDates: [...prev.shootingDates, val] }));
    }
    input.value = '';
  };

  const handleRemoveDate = (field: 'castingDates' | 'shootingDates', index: number) => {
    const newDates = [...form[field]];
    newDates.splice(index, 1);
    setForm((prev: any) => ({ ...prev, [field]: newDates }));
  };

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      const payload: any = { ...form };
      await adminUpdateJob(id, payload);
      navigate('/admin/jobs');
    } catch {
    } finally {
      setSaving(false);
    }
  };

  const [rolesData, setRolesData] = useState<any[]>([]);
  const [submittingRoles, setSubmittingRoles] = useState(false);
  const [showRolesStep, setShowRolesStep] = useState(false);

  useEffect(() => {
    if (roles.length > 0) {
      setRolesData(roles.map((r: any) => normalizeRoleForForm(r)));
    }
  }, [roles]);

  const normalizeRoleForForm = (r: any) => ({
    ...r,
    noOfCast: r.noOfCast?.toString() || '',
    ageMin: r.ageMin?.toString() || '1',
    ageMax: r.ageMax?.toString() || '100',
    ethnicityIds: parseJsonArray(r.ethnicity),
    nationalityIds: parseJsonArray(r.nationality),
    languageIds: parseJsonArray(r.languageSpoken),
    dialectIds: parseJsonArray(r.dialectsSpoken),
    locationCountryIds: parseJsonArray(r.locationCountry),
    locationCityIds: r.locationCityId ? [r.locationCityId] : [],
    experience: r.experience ? (typeof r.experience === 'string' ? JSON.parse(r.experience) : r.experience) : [],
    paymentDetails: r.payment ? mapDbPaymentToForm(r.paymentType, r.payment) : {},
  });

  const mapDbPaymentToForm = (type: string, p: any) => {
    if (!p) return {};
    switch (type) {
      case 'per_hour':
        return { hoursPerDay: p.hourPerDay, budgetPerHour: p.hourBudgetPerHour, noOfDays: p.hourNoOfDays };
      case 'per_day':
        return { fullDay: p.dayFullDay, halfDay: p.dayHalfDay, budgetFullDay: p.dayBudgetFullDay, budgetHalfDay: p.dayBudgetHalfDay, totalBudget: p.dayTotalBudget };
      case 'per_week':
        return { noOfWeek: p.weekNoOfWeek, daysPerWeek: p.weekDaysPerWeek, budgetPerWeek: p.weekBudgetPerWeek };
      case 'per_month':
        return { noOfMonth: p.monthNoOfMonth, daysPerMonth: p.monthDayPerMonth, budgetPerMonth: p.monthBudgetPerMonth };
      case 'package':
        return { fullDay: p.packageBudgetFullDay, halfDay: p.packageBudgetHalfDay, totalBudget: p.packageTotalBudget };
      default:
        return {};
    }
  };

  const handleRolesSubmit = async () => {
    if (!id) return;
    setSubmittingRoles(true);
    try {
      for (const role of rolesData) {
        if (role.id) {
          const { id: _, jobId: __, createdAt: ___, updatedAt: ____, payment: _____, ...updateData } = role;
          await adminUpdateRole(id, role.id, updateData);
        } else {
          const { id: _, ...rest } = role;
          await adminAddRole(id, rest);
        }
      }
      const res = await getAdminJobById(id);
      setRoles(res.data.data.roles || []);
      setShowRolesStep(false);
    } catch {
    } finally {
      setSubmittingRoles(false);
    }
  };

  if (loading) {
    return (
      <div className="-mx-6 -mb-6 flex min-h-[320px] w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading job</span>
        </div>
      </div>
    );
  }

  return (
    <div className="-mx-6 -mb-6 bg-white font-jakarta text-[#0B1E6B]">
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div>
            <Link to="/admin/jobs" className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#C71E7B] hover:underline">
              <ArrowLeft className="h-4 w-4" /> Back to jobs
            </Link>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px]">Edit job</h1>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          <div className="mb-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setShowRolesStep(false)}
              className={`rounded-full px-5 py-[9px] text-sm font-extrabold transition-colors ${
                !showRolesStep ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]'
              }`}
            >
              1. Job info
            </button>
            <button
              type="button"
              onClick={() => setShowRolesStep(true)}
              className={`rounded-full px-5 py-[9px] text-sm font-extrabold transition-colors ${
                showRolesStep ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]'
              }`}
            >
              2. Roles ({roles.length})
            </button>
          </div>

          {!showRolesStep ? (
            <div className="flex flex-col gap-5">
              <div className={cardClass}>
                <h2 className="mb-[18px] font-grotesque text-[22px] font-extrabold">Job info</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className={labelClass}>Job title</label>
                    <input type="text" value={form.title || ''} onChange={(e) => handleChange('title', e.target.value)} className={fieldClass} placeholder="Hiring co-actor" />
                  </div>
                  <div>
                    <label className={labelClass}>Sub title</label>
                    <input type="text" value={form.subTitle || ''} onChange={(e) => handleChange('subTitle', e.target.value)} className={fieldClass} placeholder="Optional sub title" />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className={labelClass}>Description</label>
                    <div className="overflow-hidden rounded-[14px] border-2 border-[#0B1E6B] bg-white">
                      <HtmlEditor value={form.description || ''} onChange={(v: string) => handleChange('description', v)} />
                    </div>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className={labelClass}>Job image</label>
                    {form.image && (
                      <div className="mb-3 flex items-center gap-3">
                        <img src={form.image} alt="Job" className="h-24 w-auto rounded-[14px] border-2 border-[#FF4FA3] bg-white object-contain p-1" />
                        <button type="button" onClick={() => setForm((prev: any) => ({ ...prev, image: '' }))} className="text-xs font-extrabold text-[#C71E7B] hover:underline">Remove</button>
                      </div>
                    )}
                    <label className="flex cursor-pointer items-center gap-3.5 rounded-[18px] border-[3px] border-dashed border-[#0B1E6B] bg-white px-[22px] py-[22px] transition-colors hover:border-[#FF4FA3]">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B]">
                        <Upload className="h-5 w-5" />
                      </span>
                      <span>
                        <b className="block text-sm font-extrabold">{imageUploading ? 'Uploading...' : 'Choose file'}</b>
                        <span className="text-[13px] text-[#4A5588]">JPEG or PNG</span>
                      </span>
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              <div className={cardClass}>
                <h2 className="mb-[18px] font-grotesque text-[22px] font-extrabold">Details</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className={labelClass}>Usage</label>
                    <input type="text" value={form.usage || ''} onChange={(e) => handleChange('usage', e.target.value)} className={fieldClass} placeholder="e.g. 1 year digital" />
                  </div>
                  <div>
                    <label className={labelClass}>Category</label>
                    <select value={form.categoryId || ''} onChange={(e) => handleChange('categoryId', e.target.value)} className={`${fieldClass} cursor-pointer`}>
                      <option value="">Select</option>
                      {(options.categories || []).map((c: any) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Project type</label>
                    <select value={form.projectTypeId || ''} onChange={(e) => handleChange('projectTypeId', e.target.value)} className={`${fieldClass} cursor-pointer`}>
                      <option value="">Select</option>
                      {(options.projectTypes || []).map((p: any) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Payment info</label>
                    <select value={form.paymentInfo || ''} onChange={(e) => handleChange('paymentInfo', e.target.value)} className={`${fieldClass} cursor-pointer`}>
                      <option value="">Select</option>
                      <option value="paid">Paid</option>
                      <option value="unpaid">Unpaid</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className={cardClass}>
                <h2 className="mb-[18px] font-grotesque text-[22px] font-extrabold">Location</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className={labelClass}>Casting country</label>
                    <select value={form.castingCountryId || ''} onChange={(e) => handleChange('castingCountryId', e.target.value)} className={`${fieldClass} cursor-pointer`}>
                      <option value="">Select</option>
                      {(options.countries || []).map((c: any) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Casting city</label>
                    <select value={form.castingCityId || ''} onChange={(e) => handleChange('castingCityId', e.target.value)} className={`${fieldClass} cursor-pointer`}>
                      <option value="">Select</option>
                      {(options.cities || []).filter((c: any) => !form.castingCountryId || c.countryId === form.castingCountryId).map((c: any) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Shooting country</label>
                    <select value={form.shootingCountryId || ''} onChange={(e) => handleChange('shootingCountryId', e.target.value)} className={`${fieldClass} cursor-pointer`}>
                      <option value="">Select</option>
                      {(options.countries || []).map((c: any) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Shooting city</label>
                    <select value={form.shootingCityId || ''} onChange={(e) => handleChange('shootingCityId', e.target.value)} className={`${fieldClass} cursor-pointer`}>
                      <option value="">Select</option>
                      {(options.cities || []).filter((c: any) => !form.shootingCountryId || c.countryId === form.shootingCountryId).map((c: any) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className={cardClass}>
                <h2 className="mb-[18px] font-grotesque text-[22px] font-extrabold">Dates</h2>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div>
                    <label className={labelClass}>Casting dates</label>
                    <div className="mb-2 flex gap-2">
                      <input id="editCastingDate" type="date" className={fieldClass} />
                      <button type="button" onClick={handleAddCastingDate} className="shrink-0 rounded-full bg-[#0B1E6B] px-[22px] text-sm font-extrabold text-white">Add</button>
                    </div>
                    {castingDateWarn && <p className="mb-1 text-xs font-bold text-[#C71E7B]">{castingDateWarn}</p>}
                    <div className="flex flex-wrap gap-1.5">
                      {form.castingDates.map((date: string, i: number) => (
                        <span key={i} className="flex items-center gap-1.5 rounded-full border-2 border-[#0B1E6B]/20 bg-white px-3 py-1 text-xs font-bold">
                          {new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          <button type="button" onClick={() => handleRemoveDate('castingDates', i)} className="text-[#C71E7B] font-extrabold leading-none">&times;</button>
                        </span>
                      ))}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4A5588]">
                      Add all casting dates for this job. Click "Add" after selecting a date.
                    </p>
                  </div>
                  <div>
                    <label className={labelClass}>Shooting dates</label>
                    <div className="mb-2 flex gap-2">
                      <input id="editShootingDate" type="date" className={fieldClass} />
                      <button type="button" onClick={handleAddShootingDate} className="shrink-0 rounded-full bg-[#0B1E6B] px-[22px] text-sm font-extrabold text-white">Add</button>
                    </div>
                    {shootingDateWarn && <p className="mb-1 text-xs font-bold text-[#C71E7B]">{shootingDateWarn}</p>}
                    <div className="flex flex-wrap gap-1.5">
                      {form.shootingDates.map((date: string, i: number) => (
                        <span key={i} className="flex items-center gap-1.5 rounded-full border-2 border-[#0B1E6B]/20 bg-white px-3 py-1 text-xs font-bold">
                          {new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          <button type="button" onClick={() => handleRemoveDate('shootingDates', i)} className="text-[#C71E7B] font-extrabold leading-none">&times;</button>
                        </span>
                      ))}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4A5588]">
                      Add all shoot / project dates for this job. Click "Add" after selecting a date.
                    </p>
                  </div>
                  <div className="lg:col-span-2">
                    <label className={labelClass}>Last date to apply</label>
                    <input type="date" value={form.lastDateToApply ? form.lastDateToApply.split('T')[0] : ''} onChange={(e) => handleChange('lastDateToApply', e.target.value)} className={fieldClass} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-[#0B1E6B] py-3 pl-6 pr-3 text-white sm:rounded-full sm:pl-[28px]">
                <span className="text-sm font-semibold text-white/80">Changes are saved when you press save</span>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowRolesStep(true)}
                    className="rounded-full border-2 border-white px-[22px] py-3 text-sm font-extrabold text-white transition-colors hover:bg-white hover:text-[#0B1E6B]"
                  >
                    Manage roles ({roles.length})
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-full bg-[#FF4FA3] px-[30px] py-3.5 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <div className={cardClass}>
                <div className="rounded-[22px] border-2 border-[#0B1E6B] bg-white p-4 sm:p-5">
                  <RolesStep
                    roles={rolesData}
                    setRoles={setRolesData}
                    jobPaymentInfo={form.paymentInfo}
                    options={options}
                    onBack={() => setShowRolesStep(false)}
                    onSubmit={handleRolesSubmit}
                    submitting={submittingRoles}
                    submitLabel="Save roles"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AdminJobEdit;