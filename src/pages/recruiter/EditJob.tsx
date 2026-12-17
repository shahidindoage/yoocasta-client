import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import RecruiterGuard from '../../auth/RecruiterGuard';
import { getJobOptions, getJobById, updateJob, addRole, updateRole, deleteRole } from '../../api/job.api';
import { ArrowLeft } from 'lucide-react';
import JobInformationStep from './post-job/JobInformationStep';
import RolesStep from './post-job/RolesStep';

const formatDate = (d: string) => d ? d.split('T')[0] : '';
const parseDates = (d: any) => {
  if (Array.isArray(d)) return d;
  if (typeof d === 'string') { try { return JSON.parse(d); } catch {} return []; }
  return [];
};
const PAYMENT_MAP: Record<string, string> = {
  hourPerDay: 'hoursPerDay', hourBudgetPerHour: 'budgetPerHour', hourNoOfDays: 'noOfDays',
  dayFullDay: 'fullDay', dayHalfDay: 'halfDay', dayBudgetFullDay: 'budgetFullDay', dayBudgetHalfDay: 'budgetHalfDay', dayTotalBudget: 'totalBudget',
  weekNoOfWeek: 'noOfWeek', weekDaysPerWeek: 'daysPerWeek', weekBudgetPerWeek: 'budgetPerWeek',
  monthNoOfMonth: 'noOfMonth', monthDayPerMonth: 'daysPerMonth', monthBudgetPerMonth: 'budgetPerMonth',
  packageBudgetFullDay: 'fullDay', packageBudgetHalfDay: 'halfDay', packageTotalBudget: 'totalBudget',
};

export default function EditJob() {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [options, setOptions] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [jobData, setJobData] = useState({
    castingService: 'portal',
    title: '',
    subTitle: '',
    description: '',
    usage: '',
    categoryId: '',
    projectTypeId: '',
    paymentInfo: '',
    castingCityId: '',
    castingCountryId: '',
    castingDates: [] as string[],
    lastDateToApply: '',
    shootingCityId: '',
    shootingCountryId: '',
    shootingDates: [] as string[],
    image: '',
  });

  const [rolesData, setRolesData] = useState<any[]>([]);

  useEffect(() => {
    if (!jobId) return;
    Promise.all([getJobOptions(), getJobById(jobId)])
      .then(([optRes, jobRes]) => {
        setOptions(optRes.data.data);
        const job = jobRes.data.data;
        setJobData({
          castingService: job.castingService || 'portal',
          title: job.title || '',
          subTitle: job.subTitle || '',
          description: job.description || '',
          usage: job.usage || '',
          categoryId: job.categoryId || '',
          projectTypeId: job.projectTypeId || '',
          paymentInfo: job.paymentInfo || '',
          castingCityId: job.castingCityId || '',
          castingCountryId: job.castingCity?.countryId || '',
          castingDates: parseDates(job.castingDates),
          lastDateToApply: formatDate(job.lastDateToApply),
          shootingCityId: job.shootingCityId || '',
          shootingCountryId: job.shootingCity?.countryId || '',
          shootingDates: parseDates(job.shootingDates),
          image: job.image || '',
        });
        setRolesData(job.roles?.map((r: any) => {
          const parseArr = (v: any) => {
            if (Array.isArray(v)) return v;
            if (typeof v === 'string') { try { return JSON.parse(v); } catch {} return []; }
            return [];
          };
          return {
            id: r.id,
            title: r.title || '',
            description: r.description || '',
            usage: r.usage || '',
            noOfCast: r.noOfCast?.toString() || '',
            gender: r.gender || '',
            ageMin: r.ageMin?.toString() || '1',
            ageMax: r.ageMax?.toString() || '100',
            experience: parseArr(r.experience),
            ethnicityIds: parseArr(r.ethnicity),
            nationalityIds: parseArr(r.nationality),
            languageIds: parseArr(r.languageSpoken),
            dialectIds: parseArr(r.dialectsSpoken),
            locationCountryIds: parseArr(r.locationCountry),
            locationCityIds: r.locationCityId ? [r.locationCityId] : [],
            question1: r.question1 || '',
            question2: r.question2 || '',
            question3: r.question3 || '',
            requiredProfileVideo: r.requiredProfileVideo || false,
            requiredCastingVideo: r.requiredCastingVideo || false,
            paymentType: r.paymentType || '',
            paymentDetails: r.payment ? Object.fromEntries(Object.entries(r.payment).map(([k, v]) => [PAYMENT_MAP[k] || k, v])) : {},
          };
        }) || []);

        const hasPaidRole = (job.roles || []).some((r: any) => r.paymentType);
        if (hasPaidRole) {
          setJobData((prev) => ({ ...prev, paymentInfo: 'paid' }));
        }

        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load job data');
        setLoading(false);
      });
  }, [jobId]);

  const handleNext = () => {
    if (!jobData.title || !jobData.categoryId || !jobData.paymentInfo) {
      setError('Please fill in all required job fields.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleBack = () => setStep(1);

  const handleSubmit = async () => {
    if (!jobId) return;
    try {
      setSubmitting(true);
      setError('');

      await updateJob(jobId, {
        ...jobData,
        castingDates: jobData.castingDates.length > 0 ? jobData.castingDates : null,
        shootingDates: jobData.shootingDates.length > 0 ? jobData.shootingDates : null,
        lastDateToApply: jobData.lastDateToApply || null,
      });

      const existingRoles = await getJobById(jobId).then(r => r.data.data.roles || []);
      const existingRoleIds = new Set<string>(existingRoles.map((r: any) => r.id));

      for (const role of rolesData) {
        const payload = {
          ...role,
          languageIds: role.languageIds?.length > 0 ? role.languageIds : null,
          dialectIds: role.dialectIds?.length > 0 ? role.dialectIds : null,
          experience: role.experience?.length > 0 ? role.experience : null,
        };
        try {
          if (role.id && existingRoleIds.has(role.id)) {
            await updateRole(jobId, role.id, payload);
            existingRoleIds.delete(role.id);
          } else {
            await addRole(jobId, payload);
          }
        } catch (roleErr: any) {
          console.error('Role save error:', roleErr.response?.data || roleErr);
          setError(`Failed to save role "${role.title}": ${roleErr.response?.data?.message || roleErr.message}`);
          setSubmitting(false);
          return;
        }
      }

      for (const deleteId of existingRoleIds) {
        try {
          await deleteRole(jobId, deleteId);
        } catch (delErr: any) {
          console.error('Role delete error:', delErr.response?.data || delErr);
        }
      }

      navigate('/dashboard/recruiter/jobs');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update job');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading job</span>
        </div>
      </div>
    );
  }

  return (
    <RecruiterGuard>
      <div className="min-h-screen bg-white font-jakarta text-[#0B1E6B]">
        <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
            <div>
              <Link to="/dashboard/recruiter/jobs" className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#C71E7B] hover:underline">
                <ArrowLeft className="h-4 w-4" /> Back to Manage Jobs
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
                onClick={() => setStep(1)}
                className={`rounded-full px-5 py-[9px] text-sm font-extrabold transition-colors ${
                  step === 1 ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]'
                }`}
              >
                1. Job info
              </button>
              <button
                type="button"
                disabled={step < 2}
                onClick={() => step >= 2 && setStep(2)}
                className={`rounded-full px-5 py-[9px] text-sm font-extrabold transition-colors disabled:cursor-not-allowed ${
                  step === 2 ? 'bg-[#FF4FA3] text-[#0B1E6B]' : 'border-2 border-[#0B1E6B] bg-white text-[#0B1E6B] enabled:hover:bg-[#FFEAF4] disabled:opacity-40'
                }`}
              >
                2. Roles ({rolesData.length})
              </button>
            </div>

            {error && (
              <div className="mb-5 rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">
                {error}
              </div>
            )}

            {step === 1 && (
              <JobInformationStep
                data={jobData}
                updateData={(updates: any) => setJobData({ ...jobData, ...updates })}
                options={options}
                onNext={handleNext}
              />
            )}
            {step === 2 && (
              <div className="rounded-[28px] bg-[#FFEAF4] p-6 sm:px-7 sm:py-[26px]">
                <div className="rounded-[22px] border-2 border-[#0B1E6B] bg-white p-4 sm:p-5">
                  <RolesStep
                    roles={rolesData}
                    setRoles={setRolesData}
                    jobPaymentInfo={jobData.paymentInfo}
                    options={options}
                    onBack={handleBack}
                    onSubmit={handleSubmit}
                    submitting={submitting}
                    submitLabel="Save changes"
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </RecruiterGuard>
  );
}