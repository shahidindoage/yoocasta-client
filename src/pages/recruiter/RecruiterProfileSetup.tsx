import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, FileText } from 'lucide-react';
import { getRecruiterProfile, updateRecruiterLocation, updateRecruiterProfile, uploadCompanyLogo, uploadTradeLicense } from "../../api/recruiter.api";
import { useAuthStore } from '../../store/authStore';
import { getProfileOptions } from "../../api/profile.api";

const inputClass =
  'w-full rounded-[12px] border-[1.5px] border-transparent bg-[#F1F3FA] px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const selectClass = `${inputClass} cursor-pointer`;
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const gridStyle = { gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' } as const;

const RecruiterProfileSetup = () => {
  const navigate = useNavigate();
  const { updateUser } = useAuthStore();

  const [options, setOptions] = useState<any>(null);
  const [countryId, setCountryId] = useState<string>('');
  const [cityId, setCityId] = useState<string>('');

  const [loading, setLoading] = useState(false);
  const [uploading, setLoadingUpload] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    companyName: '',
    contactPerson: '',
    phone: '',
    whatsappNo: '',
    description: '',
    website: '',
    companyType: '',
    tradeLicense: '',
  });

  const [logo, setLogo] = useState<string | null>(null);
  const DEFAULT_COMPANY_TYPES = [
    'Production/Media House',
    'Advertising Agency',
    'Freelance Casting Director',
    'Corporate',
    'Filmmaker',
    'Other',
  ];

  const [licenseFile, setLicenseFile] = useState<string | null>(null);
  const companyTypes = [...DEFAULT_COMPANY_TYPES];
  if (form.companyType && !companyTypes.includes(form.companyType)) {
    companyTypes.push(form.companyType);
  }

  useEffect(() => {
    Promise.all([getRecruiterProfile(), getProfileOptions()])
      .then(([profileRes, optRes]) => {
        const p = profileRes.data.data;
        setForm({
          companyName: p.companyName || '',
          contactPerson: p.contactPerson || '',
          phone: p.user?.phone || '',
          whatsappNo: p.user?.whatsappNo || '',
          description: p.description || '',
          website: p.website || '',
          companyType: p.companyType || '',
          tradeLicense: p.tradeLicense || '',
        });
        setLogo(p.logo);
        setLicenseFile(p.tradeLicenseFile);
        setCountryId(p.userCountryId || '');
        setCityId(p.userCityId || '');
        setOptions(optRes.data.data);
      })
      .catch(() => setError('Failed to load company profile.'));
  }, []);

  const handleLocationChange = async (newCityId: string) => {
    setCityId(newCityId);
    try {
      await updateRecruiterLocation(newCityId);
    } catch (err) {
      console.error('Failed to save location immediately, it will save with the form.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setLoadingUpload(true);
      const res = await uploadCompanyLogo(file);
      setLogo(res.data.data.logo);
      setSuccess('Logo uploaded successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Logo upload failed');
    } finally {
      setLoadingUpload(false);
      e.target.value = '';
    }
  };
  void handleLogoUpload;

  const handleLicenseUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setLoadingUpload(true);
      const res = await uploadTradeLicense(file);
      setLicenseFile(res.data.data.tradeLicenseFile);
      setSuccess('Trade license uploaded successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'License upload failed');
    } finally {
      setLoadingUpload(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      await updateRecruiterProfile(form);
      updateUser({ profileCompleted: true });
      setSuccess('Company profile saved successfully!');
      setTimeout(() => navigate('/dashboard/recruiter'), 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
        <div className="pointer-events-none absolute -right-[70px] -top-[70px] h-[160px] w-[160px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[90px] -left-[70px] h-[160px] w-[160px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-10 px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-16">
          <div className="min-w-0 flex-1 basis-[420px]">
            <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Recruiter profile</div>
            <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
              Company <span className="text-[#FF4FA3]">Profile</span>
            </h1>
            <p className="mt-4 text-[17px] font-bold leading-[1.6] text-[#FFD1E8]">
              Manage your company information and branding.
            </p>
          </div>

          {logo ? (
            <img
              src={logo}
              alt="Company Logo"
              className="aspect-square w-[150px] flex-none rounded-[28px] border-[6px] border-white bg-[#0B1E6B] object-cover sm:w-[190px]"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex aspect-square w-[150px] flex-none items-center justify-center rounded-[28px] border-[6px] border-white bg-[#FF4FA3] font-grotesque text-[72px] font-extrabold text-[#0B1E6B] sm:w-[190px]">
              {form.companyName?.[0] || 'C'}
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-12">
          {(error || success) && (
            <div className="mb-6 space-y-2">
              {error && (
                <div className="rounded-[14px] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">
                  {error}
                </div>
              )}
              {success && (
                <div className="rounded-[14px] bg-[#F1F3FA] px-5 py-3 text-sm font-bold text-[#0B1E6B]">
                  {success}
                </div>
              )}
            </div>
          )}

          {!options ? (
            <div className="flex min-h-[400px] w-full items-center justify-center">
              <div className="flex flex-col items-center gap-5">
                <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
                <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading profile</span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <p className="m-0 max-w-[680px] text-[17px] leading-[1.6] text-[#4A5588]">
                Start with your company details, where you are based and your trade license.
              </p>

              <div className="border-t border-[#0B1E6B]/12 pb-1.5 pt-[30px]">
                <h2 className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">Company details</h2>
                <div className="mt-5 grid gap-4" style={gridStyle}>
                  <label className="block min-w-0">
                    <span className={labelClass}>Company Name *</span>
                    <input id="companyName" name="companyName" value={form.companyName} onChange={handleChange} required className={inputClass} />
                  </label>
                  <label className="block min-w-0">
                    <span className={labelClass}>Contact Person</span>
                    <input id="contactPerson" name="contactPerson" value={form.contactPerson} onChange={handleChange} className={inputClass} />
                  </label>
                  <label className="block min-w-0">
                    <span className={labelClass}>Phone Number</span>
                    <input id="phone" name="phone" value={form.phone} onChange={handleChange} type="tel" className={inputClass} />
                  </label>
                  <label className="block min-w-0">
                    <span className={labelClass}>WhatsApp Number</span>
                    <input id="whatsappNo" name="whatsappNo" value={form.whatsappNo} onChange={handleChange} className={inputClass} placeholder="+971xxxxxxxxx" />
                  </label>
                  <label className="block min-w-0">
                    <span className={labelClass}>Country</span>
                    <select
                      id="country"
                      value={countryId}
                      onChange={(e) => { setCountryId(e.target.value); setCityId(''); }}
                      className={selectClass}
                    >
                      <option value="">Select Country...</option>
                      {options?.countries?.map((c: any) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block min-w-0">
                    <span className={labelClass}>City *</span>
                    <select id="city" value={cityId} onChange={(e) => handleLocationChange(e.target.value)} className={selectClass}>
                      <option value="">Select City...</option>
                      {options?.cities
                        ?.filter((c: any) => !countryId || c.countryId === countryId)
                        .map((c: any) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                  </label>
                  <label className="block min-w-0">
                    <span className={labelClass}>Company Type</span>
                    <select id="companyType" name="companyType" value={form.companyType} onChange={handleChange} className={selectClass}>
                      <option value="">Select Type...</option>
                      {companyTypes.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block min-w-0">
                    <span className={labelClass}>Website</span>
                    <input id="website" type="url" name="website" value={form.website} onChange={handleChange} placeholder="https://" className={inputClass} />
                  </label>
                </div>
              </div>

              <div className="border-t border-[#0B1E6B]/12 pb-1.5 pt-[30px]">
                <h2 className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">About the company</h2>
                <div className="mt-5">
                  <label htmlFor="description" className={labelClass}>Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Brief overview of your company..."
                    className={`${inputClass} resize-y`}
                  />
                </div>
              </div>

              <div className="border-t border-[#0B1E6B]/12 pb-1.5 pt-[30px]">
                <h2 className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">Trade License</h2>
                <div className="mt-5">
                  <label htmlFor="tradeLicense" className={labelClass}>License Number / ID</label>
                  <input
                    id="tradeLicense"
                    name="tradeLicense"
                    value={form.tradeLicense}
                    onChange={handleChange}
                    placeholder="e.g., CN-1234567"
                    className={inputClass}
                  />
                </div>

                <div className="group relative mt-5 rounded-[16px] border-2 border-dashed border-[#0B1E6B]/20 bg-[#F6F7FC] p-6 text-center transition-colors hover:border-[#FF4FA3]">
                  {licenseFile ? (
                    <div className="space-y-3">
                      <div className="inline-flex items-center gap-2 rounded-full bg-[#FFEAF4] px-4 py-2 text-xs font-extrabold text-[#0B1E6B]">
                        <Check className="h-4 w-4 text-[#C71E7B]" strokeWidth={2.6} />
                        Document Attached
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                        <a
                          href={licenseFile}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[13px] font-extrabold text-[#C71E7B] underline underline-offset-4 transition-opacity hover:opacity-70"
                        >
                          Preview Document ↗
                        </a>
                        <label className="cursor-pointer text-[13px] font-extrabold text-[#0B1E6B] transition-opacity hover:opacity-70">
                          Replace Document
                          <input type="file" accept=".pdf,image/*" onChange={handleLicenseUpload} className="hidden" disabled={uploading} />
                        </label>
                      </div>
                    </div>
                  ) : (
                    <label className="block cursor-pointer">
                      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FF4FA3] transition-transform group-hover:scale-105">
                        <FileText className="h-6 w-6 text-[#0B1E6B]" strokeWidth={2.2} />
                      </span>
                      <span className="mt-3 block text-[15px] font-extrabold text-[#0B1E6B]">
                        {uploading ? 'Uploading...' : 'Drop a file here'}
                      </span>
                      <span className="mt-1 block text-[13px] text-[#4A5588]">PDF or image · Click to upload Trade License</span>
                      <input type="file" accept=".pdf,image/*" onChange={handleLicenseUpload} className="hidden" disabled={uploading} />
                    </label>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-[14px] bg-[#FF4FA3] px-8 py-[15px] text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? 'Saving...' : 'Save and finish'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};

export default RecruiterProfileSetup;