import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clapperboard, Inbox } from 'lucide-react';
import RecruiterGuard from '../../auth/RecruiterGuard';
import { getMyJobs } from '../../api/job.api';

const selectClass =
  'w-full cursor-pointer rounded-full border-2 border-[#0B1E6B] bg-white px-4 py-2.5 text-sm font-bold text-[#0B1E6B] outline-none transition-colors focus:border-[#FF4FA3]';

export default function ManageJobs() {
 const navigate = useNavigate();
 const [jobs, setJobs] = useState<any[]>([]);
 const [loading, setLoading] = useState(true);
 
 // Filter & Sort States
 const [filter, setFilter] = useState('all'); // all, active, inactive, expired
 const [sort, setSort] = useState('latest'); // latest, oldest, expiring_soon, most_applied, least_applied

 useEffect(() => {
  getMyJobs()
   .then((res) => {
    setJobs(res.data.data || []);
   })
   .catch((err) => console.error(err))
   .finally(() => setLoading(false));
 }, []);

 // Aggregated Stats
 const totalJobs = jobs.length;
 const totalApplications = jobs.reduce((sum, job) => sum + (job.totalApplications || 0), 0);

 // Derived Filter Logic
 const processedJobs = jobs
  .filter(job => {
   const isExpired = job.lastDateToApply && new Date(job.lastDateToApply) < new Date();
   if (filter === 'active') return job.status === 'APPROVED' && !isExpired;
   if (filter === 'inactive') return job.status === 'PENDING' && !isExpired;
   if (filter === 'expired') return isExpired;
   // 'all': hide expired jobs only when sorting by expiring soon
   if (filter === 'all' && sort === 'expiring_soon' && isExpired) return false;
   return true; // 'all'
  })
  .sort((a, b) => {
   if (sort === 'latest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
   if (sort === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
   if (sort === 'expiring_soon') {
    const dateA = a.lastDateToApply ? new Date(a.lastDateToApply).getTime() : Infinity;
    const dateB = b.lastDateToApply ? new Date(b.lastDateToApply).getTime() : Infinity;
    return dateA - dateB;
   }
   if (sort === 'most_applied') return (b.totalApplications || 0) - (a.totalApplications || 0);
   if (sort === 'least_applied') return (a.totalApplications || 0) - (b.totalApplications || 0);
   return 0;
  });

 if (loading) {
  return (
   <div className="flex min-h-screen w-full items-center justify-center bg-white font-jakarta">
    <div className="flex flex-col items-center gap-5">
     <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#FFEAF4] border-t-[#FF4FA3]" />
     <span className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#0B1E6B]">Loading jobs</span>
    </div>
   </div>
  );
 }

 return (
  <RecruiterGuard>
  <div className="bg-white font-jakarta text-[#0B1E6B]">
   {/* Hero */}
   <section className="relative overflow-hidden bg-[#0B1E6B] text-white">
    <div className="pointer-events-none absolute -right-[70px] -top-[70px] h-[160px] w-[160px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
    <div className="pointer-events-none absolute -bottom-[90px] -left-[70px] h-[160px] w-[160px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
    <div className="relative mx-auto flex max-w-[1440px] flex-wrap items-start justify-between gap-8 px-[clamp(20px,5.5vw,80px)] pb-[70px] pt-16">
     <div className="min-w-0 flex-1 basis-[420px]">
      <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Recruiter</div>
      <h1 className="mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
       Manage <span className="text-[#FF4FA3]">Jobs</span>
      </h1>
      <p className="mt-4 text-[17px] font-bold leading-[1.6] text-[#FFD1E8]">View and manage your job postings.</p>
     </div>
     <Link
      to="/dashboard/recruiter/post-job"
      className="rounded-full bg-[#FF4FA3] px-6 py-3.5 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
     >
      + Post New Job
     </Link>
    </div>
   </section>

   <section>
    <div className="mx-auto max-w-[1440px] space-y-8 px-[clamp(20px,5.5vw,80px)] pb-24 pt-12">
     {/* Stats */}
     <div className="grid grid-cols-1 gap-[22px] md:grid-cols-2">
      <div className="yc-lift flex items-center justify-between rounded-[28px] border-2 border-[#0B1E6B] bg-white p-6">
       <div>
        <p className="m-0 text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">Total Jobs Posted</p>
        <p className="m-0 mt-2 font-grotesque text-[40px] font-extrabold leading-none text-[#0B1E6B]">{totalJobs}</p>
       </div>
       <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] bg-[#FF4FA3]">
        <Clapperboard className="h-7 w-7 text-[#0B1E6B]" strokeWidth={2.2} />
       </span>
      </div>
      <div className="yc-lift flex items-center justify-between rounded-[28px] border-2 border-[#0B1E6B] bg-white p-6">
       <div>
        <p className="m-0 text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">Total Applications</p>
        <p className="m-0 mt-2 font-grotesque text-[40px] font-extrabold leading-none text-[#0B1E6B]">{totalApplications}</p>
       </div>
       <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] bg-[#FFEAF4]">
        <Inbox className="h-7 w-7 text-[#C71E7B]" strokeWidth={2.2} />
       </span>
      </div>
     </div>

     {/* Filters & Sorting */}
     <div className="grid grid-cols-1 gap-4 rounded-[28px] border-2 border-[#0B1E6B] bg-white p-5 sm:grid-cols-2">
      <div>
       <label htmlFor="status-filter" className="mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]">Filter By Status</label>
       <select
        id="status-filter"
        value={filter}
        onChange={e => setFilter(e.target.value)}
        className={selectClass}
       >
        <option value="all">All Jobs</option>
        <option value="active">Active Jobs</option>
        <option value="inactive">Inactive / Pending Jobs</option>
        <option value="expired">Expired Jobs</option>
       </select>
      </div>
      <div>
       <label htmlFor="sort-by" className="mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]">Sort By</label>
       <select
        id="sort-by"
        value={sort}
        onChange={e => setSort(e.target.value)}
        className={selectClass}
       >
        <option value="latest">Latest Jobs</option>
        <option value="oldest">Oldest Jobs</option>
        <option value="expiring_soon">Expiring Soon</option>
        <option value="most_applied">Most Applied Jobs</option>
        <option value="least_applied">Least Applied Jobs</option>
       </select>
      </div>
     </div>

     {/* Table */}
     <div className="overflow-x-auto rounded-[28px] border-2 border-[#0B1E6B] bg-white shadow-[0_14px_40px_rgba(11,30,107,0.18)]">
      <table className="w-full min-w-[860px] text-left">
       <thead>
        <tr className="bg-[#FFEAF4] text-[12px] font-extrabold uppercase tracking-[1.2px] text-[#C71E7B]">
         <th className="px-6 py-4">Title</th>
         <th className="px-6 py-4 text-center">Applications</th>
         <th className="px-6 py-4 text-center">Shortlisted</th>
         <th className="px-6 py-4 text-center">Selected</th>
         <th className="px-6 py-4 text-center">Views</th>
         <th className="px-6 py-4">Created</th>
         <th className="px-6 py-4">Expired</th>
         <th className="px-6 py-4">Status</th>
         <th className="px-6 py-4 text-right">Action</th>
        </tr>
       </thead>
       <tbody className="divide-y divide-[#0B1E6B]/10">
        {processedJobs.length === 0 ? (
         <tr>
          <td colSpan={9} className="px-6 py-10 text-center text-[15px] font-bold text-[#4A5588]">No jobs found matching criteria.</td>
         </tr>
        ) : (
         processedJobs.map((job) => {
          const isExpired = job.lastDateToApply && new Date(job.lastDateToApply) < new Date();
          
          return (
           <tr key={job.id} className="transition-colors hover:bg-[#FFEAF4]/60">
            <td className="px-6 py-4">
             <div className="max-w-[220px] truncate font-grotesque text-[17px] font-extrabold text-[#0B1E6B]">{job.title || 'Untitled'}</div>
             <div className="mt-0.5 text-xs font-bold text-[#4A5588]">{job._count?.roles || 0} Roles</div>
            </td>
            <td className="px-6 py-4 text-center">
             <Link
              to={`/dashboard/recruiter/jobs/${job.id}/applications`}
              className="inline-block rounded-full bg-[#FF4FA3] px-3.5 py-1.5 text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95"
             >
              {job.totalApplications || 0}
             </Link>
            </td>
            <td className="px-6 py-4 text-center">
             <Link
              to={`/dashboard/recruiter/jobs/${job.id}/applications?status=SHORTLISTED`}
              className="inline-block rounded-full border-2 border-[#0B1E6B] bg-white px-3.5 py-1 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]"
             >
              {job.shortlistedCount || 0}
             </Link>
            </td>
            <td className="px-6 py-4 text-center">
             <Link
              to={`/dashboard/recruiter/jobs/${job.id}/applications?status=SELECTED`}
              className="inline-block rounded-full bg-[#0B1E6B] px-3.5 py-1.5 text-sm font-extrabold text-white transition hover:opacity-90"
             >
              {job.selectedCount || 0}
             </Link>
            </td>
            <td className="px-6 py-4 text-center text-[15px] font-bold text-[#4A5588]">{job.views || 0}</td>
            <td className="whitespace-nowrap px-6 py-4 text-sm font-bold text-[#4A5588]">
             {new Date(job.createdAt).toLocaleDateString()}
            </td>
            <td className="whitespace-nowrap px-6 py-4 text-sm font-bold text-[#4A5588]">
             {job.lastDateToApply ? new Date(job.lastDateToApply).toLocaleDateString() : 'N/A'}
            </td>
            <td className="px-6 py-4">
             {isExpired ? (
              <span className="inline-block rounded-full border-2 border-[#5B6285] bg-[#E7E8EF] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.5px] text-[#5B6285]">Expired</span>
             ) : job.status === 'APPROVED' ? (
              <span className="inline-block rounded-full border-2 border-[#0B1E6B] bg-[#FF4FA3] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.5px] text-[#0B1E6B]">Active</span>
             ) : job.status === 'PENDING' ? (
              <span className="inline-block rounded-full border-2 border-[#0B1E6B] bg-white px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.5px] text-[#0B1E6B]">Inactive</span>
             ) : (
              <span className="inline-block rounded-full border-2 border-[#5B6285] bg-[#E7E8EF] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.5px] text-[#5B6285]">{job.status}</span>
             )}
            </td>
             <td className="whitespace-nowrap px-6 py-4">
              <div className="flex items-center justify-end gap-4">
               <Link to={`/jobs/${job.id}`} className="text-sm font-extrabold text-[#C71E7B] transition-colors hover:text-[#0B1E6B]">View</Link>
               <Link to={`/dashboard/recruiter/jobs/${job.id}/edit`} className="text-sm font-extrabold text-[#4A5588] transition-colors hover:text-[#0B1E6B]">Edit</Link>
              </div>
             </td>
           </tr>
          );
         })
        )}
       </tbody>
      </table>
     </div>

    </div>
   </section>
  </div>
  </RecruiterGuard>
 );
}
