import React, { useState, useMemo } from 'react';
import HtmlEditor from '../../../components/HtmlEditor';
import { uploadJobImage } from '../../../api/job.api';
import { Upload } from 'lucide-react';

const cardClass = 'rounded-[28px] bg-[#FFEAF4] p-6 sm:px-7 sm:py-[26px]';
const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';

export default function JobInformationStep({ data, updateData, options, onNext }: any) {
 const [castingDateWarn, setCastingDateWarn] = useState('');
 const [shootingDateWarn, setShootingDateWarn] = useState('');
 const [imageUploading, setImageUploading] = useState(false);

 const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { setCastingDateWarn('Please select an image file'); return; }
  setImageUploading(true);
  setCastingDateWarn('');
  try {
   const formData = new FormData();
   formData.append('jobImage', file);
   const res = await uploadJobImage(formData);
   updateData({ image: res.data.data.url });
  } catch {
   setCastingDateWarn('Image upload failed');
  } finally {
   setImageUploading(false);
  }
 };

 const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  updateData({ [e.target.name]: e.target.value });
 };

 const handleAddCastingDate = () => {
  const input = document.getElementById('newCastingDate') as HTMLInputElement;
  const val = input?.value;
  if (!val) return;

  if (data.lastDateToApply && new Date(val) <= new Date(data.lastDateToApply)) {
   setCastingDateWarn('Casting Date must be after the Last Date To Apply.');
   return;
  }

  setCastingDateWarn('');
  if (!data.castingDates.includes(val)) {
   updateData({ castingDates: [...data.castingDates, val] });
  }
  input.value = '';
 };

 const handleAddShootingDate = () => {
  const input = document.getElementById('newShootingDate') as HTMLInputElement;
  const val = input?.value;
  if (!val) return;

  if (data.lastDateToApply && new Date(val) <= new Date(data.lastDateToApply)) {
   setShootingDateWarn('Shoot Date must be after the Last Date To Apply.');
   return;
  }

  setShootingDateWarn('');
  if (!data.shootingDates.includes(val)) {
   updateData({ shootingDates: [...data.shootingDates, val] });
  }
  input.value = '';
 };

 const handleRemoveDate = (field: 'castingDates' | 'shootingDates', index: number) => {
  const newDates = [...data[field]];
  newDates.splice(index, 1);
  updateData({ [field]: newDates });
 };

 const isFormValid = useMemo(() => {
  return (
   data.castingService === 'portal' &&
   data.title?.trim() &&
   data.subTitle?.trim() &&
   data.description?.trim() &&
   data.usage?.trim() &&
   data.categoryId &&
   data.projectTypeId &&
   data.paymentInfo &&
   data.lastDateToApply &&
   data.castingCountryId &&
   data.castingCityId &&
   data.castingDates?.length > 0 &&
   data.shootingCountryId &&
   data.shootingCityId &&
   data.shootingDates?.length > 0
  );
 }, [data]);

 if (data.castingService === 'manual') {
  return (
   <div className="space-y-5">
    <div className={cardClass}>
     <label className={labelClass}>Casting service *</label>
     <select
      name="castingService"
      value={data.castingService}
      onChange={handleChange}
      className={`${fieldClass} cursor-pointer`}
     >
      <option value="portal">Portal Casting</option>
      <option value="manual">Manual Casting</option>
     </select>

     <div className="mt-5 rounded-[22px] border-2 border-[#0B1E6B] bg-white p-6 text-center">
      <h2 className="font-grotesque text-[22px] font-extrabold text-[#C71E7B]">Manual casting selected</h2>
      <p className="mt-2 text-[15px] font-medium text-[#4A5588]">
       Thank you for selecting manual casting. Please send an email to{' '}
       <a href="mailto:casting@yoocasta.com" className="font-extrabold text-[#0B1E6B] underline">casting@yoocasta.com</a>{' '}
       with your requirements.
      </p>
     </div>
    </div>
   </div>
  );
 }

 return (
  <div className="flex flex-col gap-5">
   <div className={cardClass}>
    <h2 className="mb-[18px] font-grotesque text-[22px] font-extrabold">Job info</h2>

    <div className="mb-4 max-w-[320px]">
     <label className={labelClass}>Casting service *</label>
     <select name="castingService" value={data.castingService} onChange={handleChange} className={`${fieldClass} cursor-pointer`}>
      <option value="portal">Portal</option>
      <option value="manual">Manual</option>
     </select>
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
     <div>
      <label className={labelClass}>Job title *</label>
      <input name="title" value={data.title} onChange={handleChange} className={fieldClass} placeholder="Hiring co-actor" />
     </div>

     <div>
      <label className={labelClass}>Job sub title *</label>
      <input name="subTitle" value={data.subTitle} onChange={handleChange} className={fieldClass} placeholder="Optional sub title" />
     </div>

     <div className="sm:col-span-2">
      <label className={labelClass}>Description *</label>
      <div className="overflow-hidden rounded-[14px] border-2 border-[#0B1E6B] bg-white">
       <HtmlEditor value={data.description} onChange={(html) => updateData({ description: html })} />
      </div>
     </div>

     <div className="sm:col-span-2">
      <label className={labelClass}>Job image</label>
      {data.image && (
       <div className="mb-3 flex items-center gap-3">
        <img src={data.image} alt="Job" className="h-24 w-auto rounded-[14px] border-2 border-[#FF4FA3] bg-white object-contain p-1" />
        <button type="button" onClick={() => updateData({ image: '' })} className="text-xs font-extrabold text-[#C71E7B] hover:underline">Remove</button>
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
      {imageUploading && <p className="mt-1.5 text-xs font-bold text-[#C71E7B]">Uploading image...</p>}
     </div>
    </div>
   </div>

   <div className={cardClass}>
    <h2 className="mb-[18px] font-grotesque text-[22px] font-extrabold">Details</h2>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
     <div>
      <label className={labelClass}>Usage *</label>
      <input name="usage" value={data.usage} onChange={handleChange} className={fieldClass} placeholder="e.g. 1 year digital" />
     </div>
     <div>
      <label className={labelClass}>Category *</label>
      <select name="categoryId" value={data.categoryId} onChange={handleChange} className={`${fieldClass} cursor-pointer`}>
       <option value="">Select category...</option>
       {options?.categories?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
     </div>
     <div>
      <label className={labelClass}>Project type *</label>
      <select name="projectTypeId" value={data.projectTypeId} onChange={handleChange} className={`${fieldClass} cursor-pointer`}>
       <option value="">Select project type...</option>
       {options?.projectTypes?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
     </div>
     <div>
      <label className={labelClass}>Payment info *</label>
      <select name="paymentInfo" value={data.paymentInfo} onChange={handleChange} className={`${fieldClass} cursor-pointer`}>
       <option value="">Select...</option>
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
      <label className={labelClass}>Casting country *</label>
      <select name="castingCountryId" value={data.castingCountryId} onChange={handleChange} className={`${fieldClass} cursor-pointer`}>
       <option value="">Select...</option>
       {options?.countries?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
     </div>
     <div>
      <label className={labelClass}>Casting city *</label>
      <select name="castingCityId" value={data.castingCityId} onChange={handleChange} className={`${fieldClass} cursor-pointer`}>
       <option value="">Select...</option>
       {options?.cities?.filter((c: any) => !data.castingCountryId || c.countryId === data.castingCountryId).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
     </div>
     <div>
      <label className={labelClass}>Shooting country *</label>
      <select name="shootingCountryId" value={data.shootingCountryId} onChange={handleChange} className={`${fieldClass} cursor-pointer`}>
       <option value="">Select...</option>
       {options?.countries?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
     </div>
     <div>
      <label className={labelClass}>Shooting city *</label>
      <select name="shootingCityId" value={data.shootingCityId} onChange={handleChange} className={`${fieldClass} cursor-pointer`}>
       <option value="">Select...</option>
       {options?.cities?.filter((c: any) => !data.shootingCountryId || c.countryId === data.shootingCountryId).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
     </div>
    </div>
   </div>

   <div className={cardClass}>
    <h2 className="mb-[18px] font-grotesque text-[22px] font-extrabold">Dates</h2>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
     <div>
      <label className={labelClass}>Casting dates *</label>
      <div className="mb-2 flex gap-2">
       <input
        type="date"
        id="newCastingDate"
        min={data.lastDateToApply || undefined}
        className={fieldClass}
       />
       <button type="button" onClick={handleAddCastingDate} className="shrink-0 rounded-full bg-[#0B1E6B] px-[22px] text-sm font-extrabold text-white">Add</button>
      </div>
      {castingDateWarn && <p className="mb-1 text-xs font-bold text-[#C71E7B]">{castingDateWarn}</p>}
      <div className="flex flex-wrap gap-1.5">
       {data.castingDates.map((date: string, i: number) => (
        <span key={i} className="flex items-center gap-1.5 rounded-full border-2 border-[#0B1E6B]/20 bg-white px-3 py-1 text-xs font-bold">
         {new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
         <button type="button" onClick={() => handleRemoveDate('castingDates', i)} className="font-extrabold leading-none text-[#C71E7B]">&times;</button>
        </span>
       ))}
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-[#4A5588]">
       Add all casting dates for this job. Click "Add" after selecting a date.
      </p>
     </div>

     <div>
      <label className={labelClass}>Shooting dates *</label>
      <div className="mb-2 flex gap-2">
       <input
        type="date"
        id="newShootingDate"
        min={data.lastDateToApply || undefined}
        className={fieldClass}
       />
       <button type="button" onClick={handleAddShootingDate} className="shrink-0 rounded-full bg-[#0B1E6B] px-[22px] text-sm font-extrabold text-white">Add</button>
      </div>
      {shootingDateWarn && <p className="mb-1 text-xs font-bold text-[#C71E7B]">{shootingDateWarn}</p>}
      <div className="flex flex-wrap gap-1.5">
       {data.shootingDates.map((date: string, i: number) => (
        <span key={i} className="flex items-center gap-1.5 rounded-full border-2 border-[#0B1E6B]/20 bg-white px-3 py-1 text-xs font-bold">
         {new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
         <button type="button" onClick={() => handleRemoveDate('shootingDates', i)} className="font-extrabold leading-none text-[#C71E7B]">&times;</button>
        </span>
       ))}
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-[#4A5588]">
       Add all shoot / project dates for this job. Click "Add" after selecting a date.
      </p>
     </div>

     <div className="lg:col-span-2">
      <label className={labelClass}>Last date to apply *</label>
      <input
       type="date"
       name="lastDateToApply"
       value={data.lastDateToApply}
       onChange={(e) => {
        handleChange(e);
        setCastingDateWarn('');
       }}
       className={fieldClass}
      />
      <p className="mt-1.5 text-xs text-[#4A5588]">Must be before the casting date.</p>
     </div>
    </div>
   </div>

   <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-[#0B1E6B] py-3 pl-6 pr-3 text-white sm:rounded-full sm:pl-[28px]">
    <span className="text-sm font-semibold text-white/80">
     {isFormValid ? 'Everything looks good — continue to roles.' : 'Fill all required fields (*) to continue.'}
    </span>
    <button
     type="button"
     onClick={onNext}
     disabled={!isFormValid}
     className="rounded-full bg-[#FF4FA3] px-[30px] py-3.5 text-sm font-extrabold text-[#0B1E6B] transition-transform hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-60"
    >
     Next step →
    </button>
   </div>
  </div>
 );
}