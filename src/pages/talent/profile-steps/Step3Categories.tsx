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

export const CATEGORY_ATTRIBUTES: Record<string, { key: string; label: string; type: 'text' | 'select'; options?: string[] }[]> = {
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

const CATEGORY_HINTS: Record<string, string> = {
  'Actors & Extras': 'Film, TV, commercials and background roles',
  'Models': 'Fashion, commercial and editorial work',
  'Dancers': 'Stage, music videos and live shows',
  'Singers': 'Live events, studio and playback',
  'Photographers': 'Editorial, events and campaigns',
  'Directors': 'Film, TV and commercial directing',
  'Cinematographers / Videographers': 'Camera and video production',
  'Makeup & Hairstylists': 'Beauty, film and event styling',
  'MC/RJ/VJ/Voice Over': 'Hosting, radio and voice work',
  'Promoters': 'Brand activations and events',
  'Hostesses': 'Events, exhibitions and hospitality',
};

const Step3Categories = ({ options, onSubmit, onBack, loading, existingProfile, isFirstTime }: Props) => {
  const tp = existingProfile?.talentProfile;

  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    tp?.categories?.map((c: any) => c.categoryId) || []
  );

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId) ? prev.filter(id => id !== categoryId) : [...prev, categoryId]
    );
  };

  const handleFormSubmit = () => {
    // Category-specific questions are handled on the Details (physical) step.
    onSubmit({ categoryIds: selectedCategories });
  };

  const selectedNames = selectedCategories
    .map(id => options.categories.find((c: any) => c.id === id)?.name)
    .filter(Boolean);

  const cats = options.categories.filter((c: any) => c.name !== 'Additional Category');

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); handleFormSubmit(); }}
      className="mx-auto flex w-full max-w-[1100px] flex-col gap-6"
    >
      <p className="m-0 max-w-[680px] text-[17px] leading-[1.6] text-[#4A5588]">
        Pick the category that fits you best. We then show only the questions that matter for it.
      </p>

      <div>
        <div className="mb-3.5 text-[16px] font-extrabold text-[#0B1E6B]">Choose your main category</div>
        <div className="grid gap-3.5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))' }}>
          {cats.map((cat: any) => {
            const on = selectedCategories.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                aria-pressed={on}
                className={`flex min-h-[150px] flex-col gap-3.5 rounded-[18px] p-[22px_20px] text-left text-[#0B1E6B] transition-all ${
                  on ? '' : 'bg-[#F6F7FC] hover:bg-[#FFEAF4]'
                }`}
                style={on ? { background: '#FFEAF4', boxShadow: '0 0 0 2px #FF4FA3' } : undefined}
              >
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-[12px]"
                  style={{ background: on ? '#FF4FA3' : '#ffffff' }}
                >
                  <span className="text-[22px] font-extrabold leading-none">{cat.name.charAt(0).toUpperCase()}</span>
                </span>
                <span className="text-[16px] font-extrabold leading-tight">{cat.name}</span>
                <span className="text-xs text-[#4A5588]">{CATEGORY_HINTS[cat.name] || 'Show roles and questions for this category'}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-[22px] rounded-[14px] bg-[#FFEAF4] px-5 py-4 text-[15px] font-bold text-[#0B1E6B]">
          {selectedNames.length > 0
            ? `Selected: ${selectedNames.join(', ')}. The next screen shows the questions for ${selectedNames.length > 1 ? 'these categories' : 'this category'}.`
            : 'Select a category to continue.'}
        </div>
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
          disabled={loading || selectedCategories.length === 0}
          className="rounded-[14px] bg-[#FF4FA3] px-8 py-[15px] text-sm font-extrabold text-[#0B1E6B] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Saving...' : isFirstTime ? 'Save and next' : 'Save changes'}
        </button>
      </div>
    </form>
  );
};

export default Step3Categories;