import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import RecruiterGuard from '../../auth/RecruiterGuard';
import { getSentInvitations } from '../../api/invitations.api';

export default function SentInvitations() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSentInvitations()
      .then(res => setJobs(res.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <RecruiterGuard>
    <div className="bg-white font-jakarta text-[#0B1E6B]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
        <div className="pointer-events-none absolute -right-[70px] -top-[70px] h-[160px] w-[160px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[90px] -left-[70px] h-[160px] w-[160px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-16">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Recruiter</div>
          <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
            Sent <span className="text-[#FF4FA3]">Invitations</span>
          </h1>
          <p className="mt-4 text-[17px] font-bold leading-[1.6] text-[#FFD1E8]">
            Manage the invitations you have sent to talents
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1440px] px-[clamp(20px,5.5vw,80px)] pb-24 pt-12">
          {/* Table */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
              <span className="mt-5 text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading invitations</span>
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-[28px] bg-[#FFEAF4] px-7 py-12 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF4FA3]">
                <Send className="h-7 w-7 text-[#0B1E6B]" strokeWidth={2.2} />
              </span>
              <p className="m-0 mt-5 font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">No invitations sent yet</p>
              <Link
                to="/dashboard/recruiter/jobs"
                className="mt-6 inline-block rounded-full bg-[#FF4FA3] px-7 py-3.5 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
              >
                Browse Your Jobs
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-[28px] border-2 border-[#0B1E6B] bg-white shadow-[0_14px_40px_rgba(11,30,107,0.18)]">
              <table className="w-full min-w-[560px] text-left">
                <thead>
                  <tr className="bg-[#FFEAF4] text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">
                    <th className="px-6 py-4">Job Title</th>
                    <th className="px-6 py-4">Roles</th>
                    <th className="px-6 py-4 text-right">Invitations Sent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0B1E6B]/10">
                  {jobs.map(job => (
                    <tr key={job.id} className="transition-colors hover:bg-[#FFEAF4]/60">
                      <td className="px-6 py-4 font-grotesque text-[17px] font-extrabold text-[#0B1E6B]">{job.title || 'Untitled Job'}</td>
                      <td className="px-6 py-4 text-[15px] font-bold text-[#4A5588]">{job.roleCount} role{job.roleCount !== 1 ? 's' : ''}</td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/invitation/${job.id}`}
                          className="inline-block rounded-full bg-[#FF4FA3] px-5 py-2.5 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
                        >
                          {job.invitationCount} Invitation{job.invitationCount !== 1 ? 's' : ''}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
    </RecruiterGuard>
  );
}
