import { useState } from 'react';
import { FormOptions } from '../ProfileSetup';

interface Props {
  options: FormOptions;
  onSubmit: (data: any) => void;
  onBack: () => void;
  loading: boolean;
  existingProfile: any;
  isFirstTime: boolean;
}

const CATEGORY_ATTRIBUTES: Record<string, { key: string; label: string; type: 'text' | 'select'; options?: string[] }[]> = {
  'Singers': [
    { key: 'singing_language', label: 'Singing Language', type: 'text' },
    { key: 'style_of_songs', label: 'Style of Songs', type: 'text' },
    { key: 'singer_individual_or_band', label: 'Individual or Band', type: 'select', options: ['Individual', 'Band'] },
  ],
  'Dancers': [
    { key: 'style_of_dance', label: 'Style of Dance', type: 'text' },
    { key: 'dancer_individual_or_band', label: 'Individual or Band', type: 'select', options: ['Individual', 'Band'] },
  ],
  'Photographers': [
    { key: 'camera_worked_on', label: 'Cameras Worked On', type: 'text' },
    { key: 'photography_types', label: 'Photography Types', type: 'text' },
  ],
  'Directors': [
    { key: 'director_types_of_project', label: 'Types of Projects', type: 'text' },
    { key: 'director_assistant_level', label: 'Role Level', type: 'select', options: ['Lead', '1st Assistant', '2nd Assistant'] },
  ],
  'Cinematographers': [
    { key: 'cinematographer_cameras', label: 'Cameras Worked On', type: 'text' },
    { key: 'cinematographer_project_types', label: 'Types of Projects', type: 'text' },
  ],
  'Makeup Artists': [
    { key: 'makeup_project_types', label: 'Types of Projects', type: 'text' },
    { key: 'makeup_or_hairstylist', label: 'Specialization', type: 'select', options: ['Makeup', 'Hairstylist', 'Both'] },
  ],
  'Voice Over Artists': [
    { key: 'voiceover_project_types', label: 'Types of Projects', type: 'text' },
    { key: 'voiceover_role_type', label: 'Role Type', type: 'select', options: ['MC', 'MV', 'Voiceover', 'VJ'] },
  ],
};

const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';

const Step3Categories = ({ options, onSubmit, onBack, loading, existingProfile, isFirstTime }: Props) => {
  const tp = existingProfile?.talentProfile;

  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    tp?.categories?.map((c: any) => c.categoryId) || []
  );

  const [attributes, setAttributes] = useState<Record<string, Record<string, string>>>(() => {
    const existing: Record<string, Record<string, string>> = {};
    tp?.attributes?.forEach((attr: any) => {
      if (!existing[attr.categoryId]) existing[attr.categoryId] = {};
      existing[attr.categoryId][attr.key] = attr.value;
    });
    return existing;
  });

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleAttributeChange = (categoryId: string, key: string, value: string) => {
    setAttributes(prev => ({
      ...prev,
      [categoryId]: { ...(prev[categoryId] || {}), [key]: value }
    }));
  };

  const handleFormSubmit = () => {
    const attributesArray: any[] = [];
    Object.entries(attributes).forEach(([categoryId, attrs]) => {
      Object.entries(attrs).forEach(([key, value]) => {
        if (value) attributesArray.push({ categoryId, key, value });
      });
    });

    onSubmit({ categoryIds: selectedCategories, attributes: attributesArray });
  };

  const selectedNames = selectedCategories
    .map(id => options.categories.find((c: any) => c.id === id)?.name)
    .filter(Boolean);

  const categoriesWithFields = selectedCategories
    .map(categoryId => {
      const category = options.categories.find((c: any) => c.id === categoryId);
      return { categoryId, category, fields: CATEGORY_ATTRIBUTES[category?.name] || [] };
    })
    .filter(item => item.fields.length > 0);

  return (
    <div>
      <div className="rounded-[32px] bg-[#FFEAF4] p-6 sm:px-9 sm:py-9">
        <h2 className="font-grotesque text-[26px] font-extrabold leading-tight text-[#0B1E6B]">Select your categories</h2>
        <p className="mt-2 text-[15px] text-[#4A5588]">Choose at least one. You can add more later.</p>

        <div className="mt-6 flex flex-wrap gap-3.5">
          {options.categories.map((cat: any) => {
            const isSelected = selectedCategories.includes(cat.id);
            return (
              <button
                type="button"
                key={cat.id}
                onClick={() => toggleCategory(cat.id)}
                aria-pressed={isSelected}
                className={`rounded-full border-2 px-7 py-4 text-[17px] font-extrabold transition-colors ${
                  isSelected
                    ? 'border-[#FF4FA3] bg-[#FF4FA3] text-[#0B1E6B]'
                    : 'border-[#0B1E6B] bg-white text-[#0B1E6B] hover:border-[#FF4FA3]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        <div className="mt-7 text-sm font-extrabold text-[#0B1E6B]">
          {selectedNames.length > 0
            ? `${selectedNames.length} selected: ${selectedNames.join(', ')}`
            : 'No categories selected yet.'}
        </div>

        {categoriesWithFields.length > 0 && (
          <div className="mt-8 space-y-5">
            {categoriesWithFields.map(({ categoryId, category, fields }) => (
              <div key={categoryId} className="rounded-[24px] border-2 border-[#0B1E6B] bg-white p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="h-3.5 w-1 rounded-full bg-[#FF4FA3]" />
                  <h3 className="font-grotesque text-lg font-extrabold text-[#0B1E6B]">{category?.name}</h3>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {fields.map(field => (
                    <div key={field.key} className="space-y-1.5">
                      <label className={labelClass}>{field.label}</label>

                      {field.type === 'select' ? (
                        <select
                          value={attributes[categoryId]?.[field.key] || ''}
                          onChange={(e) => handleAttributeChange(categoryId, field.key, e.target.value)}
                          className={`${fieldClass} cursor-pointer`}
                        >
                          <option value="">Select...</option>
                          {field.options?.map(opt => (
                            <option key={opt} value={opt.toLowerCase()}>{opt}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={attributes[categoryId]?.[field.key] || ''}
                          onChange={(e) => handleAttributeChange(categoryId, field.key, e.target.value)}
                          placeholder={`Enter ${field.label.toLowerCase()}`}
                          className={fieldClass}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-9 flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-[#0B1E6B] py-3 pl-6 pr-3 text-white sm:rounded-full sm:pl-[30px]">
        <span className="text-sm font-semibold text-white/80">Your details are private and secure</span>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full border-2 border-white px-[26px] py-3 text-sm font-extrabold text-white transition-colors hover:bg-white hover:text-[#0B1E6B]"
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={handleFormSubmit}
            disabled={loading || selectedCategories.length === 0}
            className="rounded-full bg-[#FF4FA3] px-[30px] py-3.5 text-sm font-extrabold text-[#0B1E6B] transition-transform active:scale-95 hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60"
          >
            {loading ? 'Saving...' : isFirstTime ? 'Save & next →' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Step3Categories;
