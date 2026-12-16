import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getJobPaymentDetails } from '../../api/admin.api';
import { ArrowLeft, DollarSign } from 'lucide-react';

const LABEL_MAP: Record<string, string> = {
  per_hour: 'Per Hour',
  per_hour_pay: 'Per Hour',
  per_day: 'Per Day',
  per_day_pay: 'Per Day',
  per_week: 'Per Week',
  per_month: 'Per Month',
  per_month_pay: 'Per Month',
  package: 'Package',
  package_pay: 'Package',
};

interface PaymentField {
  label: string;
  value: any;
}

const PAYMENT_TYPE_ALIAS: Record<string, string> = {
  per_hour: 'per_hour',
  per_hour_pay: 'per_hour',
  per_day: 'per_day',
  per_day_pay: 'per_day',
  per_week: 'per_week',
  per_month: 'per_month',
  per_month_pay: 'per_month',
  package: 'package',
  package_pay: 'package',
};

const getPaymentFields = (type: string, p: any): PaymentField[] => {
  if (!p) return [];
  const t = PAYMENT_TYPE_ALIAS[type] || type;
  switch (t) {
    case 'per_hour':
      return [
        { label: 'Hours / Day', value: p.hourPerDay },
        { label: 'Budget / Hour (AED)', value: p.hourBudgetPerHour },
        { label: 'No of Days', value: p.hourNoOfDays },
        { label: 'Commission', value: p.hourCommission },
        { label: 'Talent Budget', value: p.hourTalentBudget },
        { label: 'Profit', value: p.hourProfit },
      ];
    case 'per_day':
      return [
        { label: 'Full Day', value: p.dayFullDay },
        { label: 'Half Day', value: p.dayHalfDay },
        { label: 'Budget Full Day', value: p.dayBudgetFullDay },
        { label: 'Budget Half Day', value: p.dayBudgetHalfDay },
        { label: 'Total Budget', value: p.dayTotalBudget },
        { label: 'Commission', value: p.dayCommission },
        { label: 'Talent Full Day', value: p.dayTalentFullDay },
        { label: 'Talent Half Day', value: p.dayTalentHalfDay },
        { label: 'Talent Total', value: p.dayTalentTotal },
        { label: 'Total Profit', value: p.dayTotalProfit },
      ];
    case 'per_week':
      return [
        { label: 'No of Weeks', value: p.weekNoOfWeek },
        { label: 'Days / Week', value: p.weekDaysPerWeek },
        { label: 'Budget / Week (AED)', value: p.weekBudgetPerWeek },
        { label: 'Commission', value: p.weekCommission },
        { label: 'Talent Budget', value: p.weekTalentBudget },
        { label: 'Profit', value: p.weekProfit },
      ];
    case 'per_month':
      return [
        { label: 'No of Months', value: p.monthNoOfMonth },
        { label: 'Days / Month', value: p.monthDayPerMonth },
        { label: 'Budget / Month (AED)', value: p.monthBudgetPerMonth },
        { label: 'Commission', value: p.monthCommission },
        { label: 'Talent Budget', value: p.monthTalentBudget },
        { label: 'Profit', value: p.monthProfit },
      ];
    case 'package':
      return [
        { label: 'Budget Full Day', value: p.packageBudgetFullDay },
        { label: 'Budget Half Day', value: p.packageBudgetHalfDay },
        { label: 'Total Budget', value: p.packageTotalBudget },
        { label: 'Commission', value: p.packageCommission },
        { label: 'Total Talent', value: p.packageTotalTalent },
        { label: 'Profit', value: p.packageProfit },
      ];
    default:
      return [];
  }
};

const JobPaymentDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getJobPaymentDetails(id)
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[320px] w-full items-center justify-center bg-white font-jakarta">
        <div className="flex flex-col items-center gap-5">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
          <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading payment details</span>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-[320px] w-full items-center justify-center bg-white px-5 font-jakarta">
        <div className="w-full max-w-md rounded-[24px] border-2 border-[#0B1E6B] bg-[#FFEAF4] px-6 py-10 text-center">
          <p className="m-0 text-sm font-bold text-[#0B1E6B]">Job not found</p>
        </div>
      </div>
    );
  }

  const hasPaymentRoles = data.roles?.some((r: any) => r.payment);

  return (
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero band */}
      <section className="border-b-2 border-[#0B1E6B] bg-[#FFEAF4]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-[clamp(16px,3vw,48px)] py-[26px]">
          <div className="min-w-0">
            <Link
              to="/admin/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#C71E7B] transition-opacity hover:opacity-70"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2.4} />
              Back to jobs
            </Link>
            <h1 className="mt-2 font-grotesque text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-1.5px] text-[#0B1E6B] [overflow-wrap:anywhere]">
              Payment
            </h1>
            <div className="mt-1.5 text-[15px] text-[#4A5588]">
              {data.title}
              {data.company?.companyName ? ` · ${data.company.companyName}` : ''}
            </div>
          </div>
          <span
            className={`rounded-full border-2 px-4 py-2 text-[13px] font-extrabold uppercase tracking-[0.5px] ${
              data.paymentInfo === 'paid'
                ? 'border-[#0B1E6B] bg-[#FF4FA3] text-[#0B1E6B]'
                : 'border-[#0B1E6B] bg-white text-[#0B1E6B]'
            }`}
          >
            Payment: {data.paymentInfo === 'paid' ? 'Paid' : 'Unpaid'}
          </span>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,48px)] pb-10 pt-7">
          {!hasPaymentRoles ? (
            <div className="rounded-[24px] bg-[#FFEAF4] px-6 py-12 text-center">
              <p className="m-0 text-sm font-bold text-[#4A5588]">No payment details found for this job.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {data.roles?.map((role: any) => {
                const fields = getPaymentFields(role.paymentType, role.payment);
                if (fields.length === 0) return null;

                return (
                  <div key={role.id} className="overflow-hidden rounded-[24px] border-2 border-[#0B1E6B] bg-white">
                    <div className="flex flex-wrap items-center gap-3 bg-[#0B1E6B] px-5 py-3.5">
                      <DollarSign className="h-4 w-4 shrink-0 text-[#FF4FA3]" strokeWidth={2.4} />
                      <h3 className="m-0 font-grotesque text-[17px] font-extrabold text-white">{role.title}</h3>
                      <span className="ml-auto rounded-full bg-[#FF4FA3] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.5px] text-[#0B1E6B]">
                        {LABEL_MAP[role.paymentType] || role.paymentType}
                      </span>
                    </div>
                    <div className="p-4 sm:p-5">
                      <table className="w-full text-sm">
                        <tbody>
                          {fields.map((f, i) =>
                            f.value != null ? (
                              <tr key={f.label} className={`border-t border-[#0B1E6B]/15 first:border-t-0 ${i % 2 === 1 ? 'bg-[#FFEAF4]/40' : ''}`}>
                                <td className="w-48 py-2.5 pr-4 text-[12px] font-extrabold uppercase tracking-[0.8px] text-[#4A5588]">{f.label}</td>
                                <td className="py-2.5 text-[15px] font-extrabold text-[#0B1E6B]">{f.value} AED</td>
                              </tr>
                            ) : null,
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default JobPaymentDetails;
