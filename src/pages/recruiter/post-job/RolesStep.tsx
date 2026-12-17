import React, { useState, useRef, useEffect } from 'react';
import HtmlEditor from '../../../components/HtmlEditor';

const INITIAL_ROLE = {
 title: '',
 description: '',
 usage: '',
 experience: [] as string[],
 ethnicityIds: [] as string[],
 nationalityIds: [] as string[],
 noOfCast: '',
 gender: '',
 ageMin: '1',
 ageMax: '100',
 languageIds: [] as string[],
 dialectIds: [] as string[],
 locationCountryIds: [] as string[],
 locationCityIds: [] as string[],
 question1: '',
 question2: '',
 question3: '',
 requiredProfileVideo: false,
 requiredCastingVideo: false,
 paymentType: '',
 paymentDetails: {} as any
};

const EXP_OPTIONS = ['Any', 'Amature', 'Intermediate', 'Experienced', 'Professional'];

const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const pillClass = 'inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition-colors';

function MultiSelectDropdown({
 label,
 field,
 items,
 values,
 onToggle,
 anyLabel = 'Any',
 placeholder = 'Select...',
}: {
 label: string;
 field: string;
 items: { id: string; name: string }[];
 values: string[];
 onToggle: (field: string, value: string) => void;
 anyLabel?: string;
 placeholder?: string;
}) {
 const [open, setOpen] = useState(false);
 const [query, setQuery] = useState('');
 const ref = useRef<HTMLDivElement>(null);

 useEffect(() => {
  const handler = (e: MouseEvent) => {
   if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
  };
  document.addEventListener('mousedown', handler);
  return () => document.removeEventListener('mousedown', handler);
 }, []);

 const isAny = values.includes('any');
 const displayText = isAny
  ? anyLabel
  : values.length === 0
  ? placeholder
  : values.length === 1
  ? (items.find(i => i.id === values[0])?.name ?? values[0])
  : `${values.length} selected`;

 const filteredItems = (items || []).filter(item =>
  item.name.toLowerCase().includes(query.trim().toLowerCase())
 );

 return (
  <div className="space-y-1.5" ref={ref}>
   <label className={labelClass}>{label}</label>
   <div className="relative">
    <button
     type="button"
     onClick={() => setOpen(v => !v)}
     className={`${fieldClass} flex items-center justify-between text-left`}
    >
     <span className={values.length === 0 && !isAny ? 'text-[#4A5588]/60' : ''}>
      {displayText}
     </span>
     <svg
      className={`h-4 w-4 text-[#0B1E6B] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
     >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
     </svg>
    </button>

    {open && (
     <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-[18px] border-2 border-[#0B1E6B] bg-white shadow-[0_18px_40px_rgba(11,30,107,0.25)]">
      <div className="sticky top-0 z-10 border-b border-[#0B1E6B]/15 bg-white px-3 py-2">
       <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`Search ${label.toLowerCase()}...`}
        className="w-full rounded-[10px] border-2 border-[#0B1E6B]/20 bg-[#FFEAF4] px-3 py-1.5 text-sm text-[#0B1E6B] outline-none focus:border-[#FF4FA3]"
       />
      </div>
      <div className="max-h-52 divide-y divide-[#0B1E6B]/10 overflow-y-auto">
       <label className="flex cursor-pointer items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[#FFEAF4]">
        <input
         type="checkbox"
         checked={isAny}
         onChange={() => onToggle(field, 'any')}
         className="h-4 w-4 flex-shrink-0 accent-[#FF4FA3]"
        />
        <span className="text-sm font-extrabold text-[#C71E7B]">{anyLabel}</span>
       </label>
       {filteredItems.length === 0 && !isAny && (
        <p className="px-4 py-3 text-xs text-[#4A5588]">No options found</p>
       )}
       {filteredItems.map(item => (
        <label
         key={item.id}
         className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 transition-colors ${
          isAny ? 'pointer-events-none opacity-40' : 'hover:bg-[#FFEAF4]'
         }`}
        >
         <input
          type="checkbox"
          checked={values.includes(item.id)}
          onChange={() => onToggle(field, item.id)}
          disabled={isAny}
          className="h-4 w-4 flex-shrink-0 accent-[#FF4FA3]"
         />
         <span className="text-sm text-[#0B1E6B]">{item.name}</span>
        </label>
       ))}
      </div>
      <div className="flex items-center justify-between border-t border-[#0B1E6B]/15 bg-[#FFEAF4] px-4 py-2">
       <span className="text-xs text-[#4A5588]">
        {isAny ? anyLabel : values.length > 0 ? `${values.length} selected` : 'None selected'}
       </span>
       <button
        type="button"
        onClick={() => setOpen(false)}
        className="text-xs font-extrabold text-[#C71E7B] hover:underline"
       >
        Done ✓
       </button>
      </div>
     </div>
    )}
   </div>
  </div>
 );
}

export default function RolesStep({ roles, setRoles, jobPaymentInfo, options, onBack, onSubmit, submitting, submitLabel = 'Finish & Post Job' }: any) {
 const [form, setForm] = useState<typeof INITIAL_ROLE>({ ...INITIAL_ROLE });
 const [editingIndex, setEditingIndex] = useState<number | null>(null);
 const [showForm, setShowForm] = useState(roles.length === 0);

 const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  const { name, value, type } = e.target;
  if (type === 'checkbox') {
   const checked = (e.target as HTMLInputElement).checked;
   setForm(prev => ({ ...prev, [name]: checked }));
  } else {
   setForm(prev => ({ ...prev, [name]: value }));
  }
 };

 const handlePaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setForm(prev => ({
   ...prev,
   paymentDetails: { ...prev.paymentDetails, [e.target.name]: e.target.value }
  }));
 };

 const handleMultiSelect = (field: string, value: string) => {
  setForm(prev => {
   const current = [...(prev as any)[field]] as string[];
   if (value === 'any') {
    return { ...prev, [field]: current.includes('any') ? [] : ['any'] };
   }
   const withoutAny = current.filter(v => v !== 'any');
   if (withoutAny.includes(value)) {
    return { ...prev, [field]: withoutAny.filter(v => v !== value) };
   }
   return { ...prev, [field]: [...withoutAny, value] };
  });
 };

 const handleSaveRole = () => {
  if (!form.title) return alert('Role Title is required');
  if (editingIndex !== null) {
   const updated = [...roles];
   updated[editingIndex] = form;
   setRoles(updated);
   setEditingIndex(null);
  } else {
   setRoles([...roles, form]);
  }
  setForm({ ...INITIAL_ROLE });
  setShowForm(false);
 };

 const editRole = (index: number) => {
  setForm(roles[index]);
  setEditingIndex(index);
  setShowForm(true);
 };

 const removeRole = (index: number) => {
  const updated = [...roles];
  updated.splice(index, 1);
  setRoles(updated);
 };

 const ageOptions = Array.from({ length: 100 }, (_, i) => i + 1);

 return (
  <div className="space-y-6">
   <div className="flex flex-wrap items-center justify-between gap-3">
    <h3 className="font-grotesque text-[22px] font-extrabold">Roles configuration</h3>
    <button type="button" onClick={onBack} className="text-sm font-extrabold text-[#C71E7B] hover:underline">&larr; Back to Job Info</button>
   </div>

   {roles.length > 0 && (
    <div className="space-y-3">
     <h4 className="font-grotesque text-[20px] font-extrabold">Added roles</h4>
     {roles.map((r: any, i: number) => (
      <div key={i} className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border-2 border-[#0B1E6B] bg-[#FFEAF4] px-[22px] py-[18px]">
       <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF4FA3] font-extrabold">{i + 1}</span>
        <div>
         <h4 className="font-grotesque text-lg font-extrabold">{r.title}</h4>
         <p className="text-xs text-[#4A5588]">{r.noOfCast} Casts • Gender: {r.gender} • Ages: {r.ageMin}–{r.ageMax}</p>
        </div>
       </div>
       <div className="flex flex-wrap gap-1.5">
        <button type="button" onClick={() => editRole(i)} className={`${pillClass} border-[#0B1E6B] bg-white text-[#0B1E6B] hover:bg-[#FFEAF4]`}>Edit</button>
        <button type="button" onClick={() => removeRole(i)} className={`${pillClass} border-[#C71E7B] bg-white text-[#C71E7B] hover:bg-[#FFEAF4]`}>Remove</button>
       </div>
      </div>
     ))}
    </div>
   )}

   {showForm ? (
    <div className="space-y-5 rounded-[28px] bg-[#FFEAF4] p-6 sm:px-7 sm:py-[26px]">
     <h3 className="font-grotesque text-[22px] font-extrabold">{editingIndex !== null ? 'Edit role' : 'Add new role'}</h3>

     <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="space-y-1.5 md:col-span-2">
       <label className={labelClass}>Role Title *</label>
       <input name="title" value={form.title} onChange={handleChange} className={fieldClass} placeholder="e.g. Co-Actor" />
      </div>

      <div className="space-y-1.5 md:col-span-2">
       <label className={labelClass}>Description *</label>
       <div className="overflow-hidden rounded-[14px] border-2 border-[#0B1E6B] bg-white">
        <HtmlEditor value={form.description} onChange={(html) => handleChange({ target: { name: 'description', value: html } } as any)} />
       </div>
      </div>

      <div className="space-y-1.5 md:col-span-2">
       <label className={labelClass}>Role Usage *</label>
       <input name="usage" value={form.usage} onChange={handleChange} className={fieldClass} />
      </div>

      <div className="space-y-1.5 md:col-span-2">
       <label className={labelClass}>Experience *</label>
       <div className="mt-2 flex flex-wrap gap-2.5">
        {EXP_OPTIONS.map(exp => (
         <label key={exp} className="flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0B1E6B] bg-white px-4 py-2 text-sm font-bold">
          <input type="checkbox" checked={form.experience.includes(exp)} onChange={() => handleMultiSelect('experience', exp)} className="accent-[#FF4FA3]" />
          {exp}
         </label>
        ))}
       </div>
      </div>

      <MultiSelectDropdown
       label="Ethnicity *"
       field="ethnicityIds"
       items={options?.ethnicities || []}
       values={form.ethnicityIds}
       onToggle={handleMultiSelect}
       anyLabel="Any Ethnicity"
       placeholder="Select ethnicity..."
      />

      <MultiSelectDropdown
       label="Nationality *"
       field="nationalityIds"
       items={options?.nationalities || []}
       values={form.nationalityIds}
       onToggle={handleMultiSelect}
       anyLabel="Any Nationality"
       placeholder="Select nationality..."
      />

      <MultiSelectDropdown
       label="Language *"
       field="languageIds"
       items={options?.languages || []}
       values={form.languageIds}
       onToggle={handleMultiSelect}
       anyLabel="Any Language"
       placeholder="Select language..."
      />

      <MultiSelectDropdown
       label="Dialects"
       field="dialectIds"
       items={options?.dialects || []}
       values={form.dialectIds}
       onToggle={handleMultiSelect}
       anyLabel="Any Dialect"
       placeholder="Select dialect..."
      />

      <div className="space-y-1.5">
       <label className={labelClass}>No of Casts *</label>
       <input type="number" name="noOfCast" value={form.noOfCast} onChange={handleChange} className={fieldClass} />
      </div>

      <div className="space-y-1.5">
       <label className={labelClass}>Gender *</label>
       <select name="gender" value={form.gender} onChange={handleChange} className={`${fieldClass} cursor-pointer`}>
        <option value="">Select...</option>
        <option value="male">Male</option>
        <option value="female">Female</option>
        <option value="male and female">Male and Female</option>
       </select>
      </div>

      <div className="space-y-1.5">
       <label className={labelClass}>Age From *</label>
       <select name="ageMin" value={form.ageMin} onChange={handleChange} className={`${fieldClass} cursor-pointer`}>
        {ageOptions.map(val => <option key={val} value={val.toString()}>{val}</option>)}
       </select>
      </div>

      <div className="space-y-1.5">
       <label className={labelClass}>Age To *</label>
       <select name="ageMax" value={form.ageMax} onChange={handleChange} className={`${fieldClass} cursor-pointer`}>
        {ageOptions.map(val => <option key={val} value={val.toString()}>{val}</option>)}
       </select>
      </div>

      <div className="space-y-2 md:col-span-2">
       <label className={labelClass}>Location from where Talent can Apply *</label>
       <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <MultiSelectDropdown
         label="Country"
         field="locationCountryIds"
         items={options?.countries || []}
         values={form.locationCountryIds}
         onToggle={handleMultiSelect}
         anyLabel="Any Country"
         placeholder="Select country..."
        />
        <MultiSelectDropdown
         label="City"
         field="locationCityIds"
         items={(options?.cities || []).filter((c: any) =>
          form.locationCountryIds.includes('any') ||
          !form.locationCountryIds.length ||
          form.locationCountryIds.includes(c.countryId)
         )}
         values={form.locationCityIds}
         onToggle={handleMultiSelect}
         anyLabel="Any City"
         placeholder="Select city..."
        />
       </div>
      </div>

      <div className="space-y-3 border-t border-[#0B1E6B]/15 pt-5 md:col-span-2">
       <h4 className="font-grotesque text-lg font-extrabold">Post questions (optional)</h4>
       <input name="question1" value={form.question1} onChange={handleChange} placeholder="Question 1" className={fieldClass} />
       <input name="question2" value={form.question2} onChange={handleChange} placeholder="Question 2" className={fieldClass} />
       <input name="question3" value={form.question3} onChange={handleChange} placeholder="Question 3" className={fieldClass} />
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:col-span-2">
       <label className="flex cursor-pointer items-center gap-2.5 rounded-[14px] border-2 border-[#0B1E6B] bg-white px-3.5 py-2.5 text-sm font-semibold">
        <input type="checkbox" name="requiredProfileVideo" checked={form.requiredProfileVideo} onChange={handleChange} className="h-[18px] w-[18px] accent-[#0B1E6B]" />
        Required to upload acting video
       </label>
       <label className="flex cursor-pointer items-center gap-2.5 rounded-[14px] border-2 border-[#0B1E6B] bg-white px-3.5 py-2.5 text-sm font-semibold">
        <input type="checkbox" name="requiredCastingVideo" checked={form.requiredCastingVideo} onChange={handleChange} className="h-[18px] w-[18px] accent-[#0B1E6B]" />
        Required to upload casting video
       </label>
      </div>

      {jobPaymentInfo === 'paid' && (
       <div className="space-y-4 rounded-[22px] border-2 border-[#0B1E6B] bg-white p-5 md:col-span-2">
        <h4 className="font-grotesque text-lg font-extrabold">Payment</h4>

        <div>
         <label className={labelClass}>Payment Type *</label>
         <select name="paymentType" value={form.paymentType} onChange={handleChange} className={`${fieldClass} cursor-pointer`}>
          <option value="">Select Payment Type...</option>
          <option value="per_hour">Per Hour</option>
          <option value="per_day">Per Day</option>
          <option value="per_week">Per Week</option>
          <option value="per_month">Per Month</option>
          <option value="package">Package</option>
         </select>
        </div>

        {form.paymentType === 'per_hour' && (
         <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input type="number" name="hoursPerDay" placeholder="No of Hours/Day" value={form.paymentDetails?.hoursPerDay ?? ''} onChange={handlePaymentChange} className={fieldClass} />
          <input type="number" name="budgetPerHour" placeholder="Budget/Hour (AED)" value={form.paymentDetails?.budgetPerHour ?? ''} onChange={handlePaymentChange} className={fieldClass} />
          <input type="number" name="noOfDays" placeholder="No of Days" value={form.paymentDetails?.noOfDays ?? ''} onChange={handlePaymentChange} className={fieldClass} />
         </div>
        )}

        {form.paymentType === 'per_day' && (
         <div className="space-y-4">
          <p className="text-xs font-bold text-[#C71E7B]">The talent budget will be the total of half day and full day budget. Enter accordingly!</p>
          <div className="grid grid-cols-1 gap-4 border-l-2 border-[#0B1E6B]/20 pl-4 sm:grid-cols-2">
           <div className="space-y-2">
            <label className="text-xs font-extrabold text-[#0B1E6B]">No of Days</label>
            <input type="number" name="fullDay" placeholder="Full Day" value={form.paymentDetails?.fullDay ?? ''} onChange={handlePaymentChange} className={fieldClass} />
            <input type="number" name="halfDay" placeholder="Half Day" value={form.paymentDetails?.halfDay ?? ''} onChange={handlePaymentChange} className={fieldClass} />
           </div>
           <div className="space-y-2">
            <label className="text-xs font-extrabold text-[#0B1E6B]">Budget (AED)</label>
            <input type="number" name="budgetFullDay" placeholder="Full Day Budget" value={form.paymentDetails?.budgetFullDay ?? ''} onChange={handlePaymentChange} className={fieldClass} />
            <input type="number" name="budgetHalfDay" placeholder="Half Day Budget" value={form.paymentDetails?.budgetHalfDay ?? ''} onChange={handlePaymentChange} className={fieldClass} />
           </div>
          </div>
         </div>
        )}

        {form.paymentType === 'per_week' && (
         <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input type="number" name="noOfWeek" placeholder="No of Week" value={form.paymentDetails?.noOfWeek ?? ''} onChange={handlePaymentChange} className={fieldClass} />
          <input type="number" name="daysPerWeek" placeholder="No of Day/Week" value={form.paymentDetails?.daysPerWeek ?? ''} onChange={handlePaymentChange} className={fieldClass} />
          <input type="number" name="budgetPerWeek" placeholder="Budget/Week (AED)" value={form.paymentDetails?.budgetPerWeek ?? ''} onChange={handlePaymentChange} className={fieldClass} />
         </div>
        )}

        {form.paymentType === 'per_month' && (
         <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input type="number" name="noOfMonth" placeholder="No of Months" value={form.paymentDetails?.noOfMonth ?? ''} onChange={handlePaymentChange} className={fieldClass} />
          <input type="number" name="daysPerMonth" placeholder="No of Days/Month" value={form.paymentDetails?.daysPerMonth ?? ''} onChange={handlePaymentChange} className={fieldClass} />
          <input type="number" name="budgetPerMonth" placeholder="Budget/Month (AED)" value={form.paymentDetails?.budgetPerMonth ?? ''} onChange={handlePaymentChange} className={fieldClass} />
         </div>
        )}

        {form.paymentType === 'package' && (
         <div className="grid grid-cols-1 gap-4 border-l-2 border-[#0B1E6B]/20 pl-4 sm:grid-cols-2">
          <div className="space-y-2">
           <label className="text-xs font-extrabold text-[#0B1E6B]">Total no of days</label>
           <input type="number" name="fullDay" placeholder="Full Day" value={form.paymentDetails?.fullDay ?? ''} onChange={handlePaymentChange} className={fieldClass} />
           <input type="number" name="halfDay" placeholder="Half Day" value={form.paymentDetails?.halfDay ?? ''} onChange={handlePaymentChange} className={fieldClass} />
          </div>
          <div className="space-y-2">
           <label className="text-xs font-extrabold text-[#0B1E6B]">Talent Total Budget (AED)</label>
           <input type="number" name="totalBudget" placeholder="Total Budget" value={form.paymentDetails?.totalBudget ?? ''} onChange={handlePaymentChange} className={fieldClass} />
          </div>
         </div>
        )}
       </div>
      )}
     </div>

     <div className="flex justify-end pt-2">
      <button type="button" onClick={handleSaveRole} className="rounded-full border-2 border-[#0B1E6B] bg-white px-6 py-3 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]">
       Save role
      </button>
     </div>
    </div>
   ) : (
    <button type="button" onClick={() => setShowForm(true)} className="flex w-full items-center justify-center gap-2 rounded-[22px] border-[3px] border-dashed border-[#0B1E6B]/40 bg-[#FFEAF4] px-5 py-5 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:border-[#FF4FA3]">
     + Add another role
    </button>
   )}

   <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-[#0B1E6B] py-3 pl-6 pr-3 text-white sm:rounded-full sm:pl-[28px]">
    <span className="text-sm font-semibold text-white/80">Jobs require admin approval after posting</span>
    <button
     type="button"
     onClick={onSubmit}
     disabled={submitting || roles.length === 0}
     className="rounded-full bg-[#FF4FA3] px-[30px] py-3.5 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-60"
    >
     {submitting ? 'Saving...' : submitLabel}
    </button>
   </div>
  </div>
 );
}