import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FormOptions } from '../ProfileSetup';
import { CATEGORY_ATTRIBUTES } from './Step3Categories';

interface Props {
  options: FormOptions;
  onSubmit: (data: any) => void;
  onBack: () => void;
  loading: boolean;
  existingProfile: any;
  isFirstTime: boolean;
}

const inputClass =
  'w-full rounded-[12px] border-[1.5px] border-transparent bg-[#F1F3FA] px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3] disabled:cursor-not-allowed disabled:text-[#4A5588]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const gridStyle = { gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' } as const;

const Step2Physical = ({ options, onSubmit, onBack, loading, existingProfile, isFirstTime }: Props) => {
  const tp = existingProfile?.talentProfile;

  const { register, handleSubmit } = useForm({
    defaultValues: {
      height: tp?.height || '',
      weight: tp?.weight || '',
      hairColor: tp?.hairColor || '',
      hairType: tp?.hairType || '',
      hairLength: tp?.hairLength || '',
      eyeColor: tp?.eyeColor || '',
      chest: tp?.chest || '',
      waist: tp?.waist || '',
      shoeSize: tp?.shoeSize || '',
      bodyStructure: tp?.bodyStructure || '',
      tattoo: tp?.tattoo || '',
    }
  });

  // Category-specific questions chosen in the previous step (Skills).
  const selectedCategoryIds: string[] = tp?.categories?.map((c: any) => c.categoryId) || [];
  const categorySections = selectedCategoryIds
    .map(categoryId => {
      const category = options.categories?.find((c: any) => c.id === categoryId);
      return { categoryId, category, fields: CATEGORY_ATTRIBUTES[category?.name] || [] };
    })
    .filter(item => item.fields.length > 0);

  const [attributes, setAttributes] = useState<Record<string, Record<string, string>>>(() => {
    const existing: Record<string, Record<string, string>> = {};
    tp?.attributes?.forEach((attr: any) => {
      if (!existing[attr.categoryId]) existing[attr.categoryId] = {};
      existing[attr.categoryId][attr.key] = attr.value;
    });
    return existing;
  });

  const setAttribute = (categoryId: string, key: string, value: string) => {
    setAttributes(prev => ({
      ...prev,
      [categoryId]: { ...(prev[categoryId] || {}), [key]: value },
    }));
  };

  const submit = (physical: any) => {
    const attributesArray: any[] = [];
    categorySections.forEach(({ categoryId }) => {
      Object.entries(attributes[categoryId] || {}).forEach(([key, value]) => {
        if (value) attributesArray.push({ categoryId, key, value });
      });
    });
    onSubmit({ ...physical, attributes: attributesArray, categoryIds: selectedCategoryIds });
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
      <p className="m-0 max-w-[680px] text-[17px] leading-[1.6] text-[#4A5588]">
        Questions change with your category. Performers describe their look, crew describe their gear and style.
      </p>

      <div className="flex flex-col gap-6">
        <div className="border-t border-[#0B1E6B]/12 pb-1.5 pt-[30px]">
          <h2 className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">Body</h2>
          <div className="mt-[20px] grid gap-4" style={gridStyle}>
            <label className="block min-w-0">
              <span className={labelClass}>Height (cm)</span>
              <input type="number" {...register('height')} placeholder="e.g. 175" className={inputClass} />
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Weight (kg)</span>
              <input type="number" {...register('weight')} placeholder="e.g. 70" className={inputClass} />
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Body structure</span>
              <select {...register('bodyStructure')} className={inputClass}>
                <option value="">Select</option>
                {['Slim', 'Athletic', 'Average', 'Heavy', 'Muscular'].map(b => (
                  <option key={b} value={b.toLowerCase()}>{b}</option>
                ))}
              </select>
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Chest (cm)</span>
              <input type="number" {...register('chest')} placeholder="e.g. 90" className={inputClass} />
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Waist (cm)</span>
              <input type="number" {...register('waist')} placeholder="e.g. 75" className={inputClass} />
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Shoe size (EU)</span>
              <input type="number" {...register('shoeSize')} placeholder="e.g. 42" className={inputClass} />
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Tattoo</span>
              <select {...register('tattoo')} className={inputClass}>
                <option value="">Select</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </label>
          </div>
        </div>

        <div className="border-t border-[#0B1E6B]/12 pb-1.5 pt-[30px]">
          <h2 className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">Hair and eyes</h2>
          <div className="mt-[20px] grid gap-4" style={gridStyle}>
            <label className="block min-w-0">
              <span className={labelClass}>Hair color</span>
              <select {...register('hairColor')} className={inputClass}>
                <option value="">Select</option>
                {['Black', 'Brown', 'Blonde', 'Red', 'Grey', 'White', 'Other'].map(c => (
                  <option key={c} value={c.toLowerCase()}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Hair type</span>
              <select {...register('hairType')} className={inputClass}>
                <option value="">Select</option>
                {['Straight', 'Wavy', 'Curly', 'Coily', 'Bald'].map(t => (
                  <option key={t} value={t.toLowerCase()}>{t}</option>
                ))}
              </select>
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Hair length</span>
              <select {...register('hairLength')} className={inputClass}>
                <option value="">Select</option>
                {['Short', 'Medium', 'Long', 'Very Long', 'Bald'].map(l => (
                  <option key={l} value={l.toLowerCase()}>{l}</option>
                ))}
              </select>
            </label>
            <label className="block min-w-0">
              <span className={labelClass}>Eye color</span>
              <select {...register('eyeColor')} className={inputClass}>
                <option value="">Select</option>
                {['Brown', 'Black', 'Blue', 'Green', 'Grey', 'Hazel', 'Other'].map(c => (
                  <option key={c} value={c.toLowerCase()}>{c}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {categorySections.map(({ categoryId, category, fields }) => (
          <div key={categoryId} className="border-t border-[#0B1E6B]/12 pb-1.5 pt-[30px]">
            <h2 className="font-grotesque text-[24px] font-extrabold leading-tight text-[#0B1E6B]">{category?.name || 'Category'}</h2>
            <div className="mt-1.5 text-sm text-[#4A5588]">Questions for your selected category.</div>
            <div className="mt-[20px] grid gap-4" style={gridStyle}>
              {fields.map(field => (
                <label key={field.key} className="block min-w-0">
                  <span className={labelClass}>{field.label}</span>
                  {field.type === 'select' ? (
                    <select
                      value={attributes[categoryId]?.[field.key] || ''}
                      onChange={(e) => setAttribute(categoryId, field.key, e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select</option>
                      {field.options?.map(opt => (
                        <option key={opt} value={opt.toLowerCase()}>{opt}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={attributes[categoryId]?.[field.key] || ''}
                      onChange={(e) => setAttribute(categoryId, field.key, e.target.value)}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      className={inputClass}
                    />
                  )}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-[14px] bg-[#E8EBF8] px-[26px] py-[14px] text-sm font-extrabold text-[#0B1E6B] transition-colors hover:brightness-95"
        >
          Back
        </button>
        <button
          type="submit"
          disabled={loading}
          className="rounded-[14px] bg-[#FF4FA3] px-8 py-[15px] text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Saving...' : isFirstTime ? 'Save and next' : 'Save changes'}
        </button>
      </div>
    </form>
  );
};

export default Step2Physical;