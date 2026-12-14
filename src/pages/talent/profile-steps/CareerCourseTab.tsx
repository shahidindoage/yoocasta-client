import { useState } from 'react';
import { Briefcase, GraduationCap, Plus, X } from 'lucide-react';
import {
  addCareerHistory, updateCareerHistory, deleteCareerHistory,
  addCourse, updateCourse, deleteCourse
} from '../../../api/profile.api';

interface Props {
  existingProfile: any;
}

const cardClass = 'rounded-[32px] border-2 border-[#0B1E6B] bg-white p-6 sm:p-[30px]';
const fieldClass = 'w-full rounded-[14px] border-2 border-[#0B1E6B] bg-white px-4 py-[13px] text-[15px] text-[#0B1E6B] outline-none transition-colors placeholder:text-[#4A5588]/50 focus:border-[#FF4FA3]';
const labelClass = 'mb-1.5 block text-[13px] font-extrabold text-[#0B1E6B]';
const chipClass = 'rounded-full bg-[#FFEAF4] px-4 py-[7px] text-xs font-extrabold text-[#C71E7B]';
const addPillClass = 'flex items-center gap-1.5 rounded-full border-2 border-[#0B1E6B] px-[18px] py-[7px] text-xs font-extrabold text-[#0B1E6B] transition-colors hover:bg-[#FFEAF4]';

const formatDate = (value?: string | null) => {
  if (!value) return '';
  return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short' });
};

const CareerCourseTab = ({ existingProfile }: Props) => {
  const tp = existingProfile?.talentProfile;

  const [careers, setCareers] = useState<any[]>(tp?.careerHistory || []);
  const [courses, setCourses] = useState<any[]>(tp?.courses || []);

  const [editingCareerId, setEditingCareerId] = useState<string | null>(null);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);

  const [newCareer, setNewCareer] = useState({ title: '', description: '', startDate: '', endDate: '' });
  const [newCourse, setNewCourse] = useState({ title: '', institution: '', year: '' });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const resetForms = () => {
    setNewCareer({ title: '', description: '', startDate: '', endDate: '' });
    setNewCourse({ title: '', institution: '', year: '' });
    setEditingCareerId(null);
    setEditingCourseId(null);
  };

  const handleAddCareer = async () => {
    if (!newCareer.title) return setError('Career title is required');
    try {
      setError('');
      const res = await addCareerHistory(newCareer);
      const created = res.data?.data?.history;
      setCareers(prev => [...prev, { ...newCareer, ...(created || {}), startDate: newCareer.startDate || null, endDate: newCareer.endDate || null }]);
      setSuccess('Career added.');
      resetForms();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add career.');
    }
  };

  const handleUpdateCareer = async (historyId: string) => {
    try {
      setError('');
      await updateCareerHistory(historyId, newCareer);
      setCareers(prev => prev.map(c => c.id === historyId ? { ...c, ...newCareer } : c));
      setSuccess('Career updated.');
      setEditingCareerId(null);
      resetForms();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update career.');
    }
  };

  const handleDeleteCareer = async (historyId: string) => {
    if (!confirm('Delete this career entry?')) return;
    try {
      await deleteCareerHistory(historyId);
      setCareers(prev => prev.filter(c => c.id !== historyId));
      setSuccess('Career deleted.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError('Failed to delete career.');
    }
  };

  const handleAddCourse = async () => {
    if (!newCourse.title) return setError('Course title is required');
    try {
      setError('');
      const res = await addCourse({ ...newCourse, year: newCourse.year ? parseInt(newCourse.year) : undefined });
      const created = res.data?.data?.course;
      setCourses(prev => [...prev, { ...newCourse, ...(created || {}) }]);
      setSuccess('Course added.');
      resetForms();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add course.');
    }
  };

  const handleUpdateCourse = async (courseId: string) => {
    try {
      setError('');
      await updateCourse(courseId, { ...newCourse, year: newCourse.year ? parseInt(newCourse.year) : undefined });
      setCourses(prev => prev.map(c => c.id === courseId ? { ...c, ...newCourse } : c));
      setSuccess('Course updated.');
      setEditingCourseId(null);
      resetForms();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update course.');
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Delete this course?')) return;
    try {
      await deleteCourse(courseId);
      setCourses(prev => prev.filter(c => c.id !== courseId));
      setSuccess('Course deleted.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError('Failed to delete course.');
    }
  };

  return (
    <div className="space-y-6">
      {(error || success) && (
        <div className="space-y-2">
          {error && (
            <div className="rounded-2xl border-2 border-[#FF4FA3] bg-[#FFEAF4] px-5 py-3 text-sm font-bold text-[#C71E7B]">{error}</div>
          )}
          {success && (
            <div className="rounded-2xl border-2 border-[#0B1E6B] bg-white px-5 py-3 text-sm font-bold text-[#0B1E6B]">{success}</div>
          )}
        </div>
      )}

      {/* Career history */}
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-grotesque text-[28px] font-extrabold text-[#0B1E6B]">Career history</h2>
          <div className="flex flex-wrap items-center gap-2">
            <span className={chipClass}>{careers.length} {careers.length === 1 ? 'entry' : 'entries'}</span>
            {!editingCareerId && (
              <button
                type="button"
                onClick={() => { resetForms(); setEditingCareerId('new'); }}
                className={addPillClass}
              >
                <Plus className="h-4 w-4" /> Add career
              </button>
            )}
          </div>
        </div>

        {editingCareerId && (
          <div className="mt-5 space-y-4 rounded-[24px] bg-[#FFEAF4] p-5">
            <div className="flex items-center gap-2 font-grotesque text-lg font-extrabold text-[#0B1E6B]">
              <Briefcase className="h-5 w-5 text-[#C71E7B]" />
              {editingCareerId === 'new' ? 'Add career' : 'Edit career'}
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>Job title *</label>
              <input
                type="text"
                placeholder="e.g. Lead Actor"
                value={newCareer.title}
                onChange={(e) => setNewCareer({ ...newCareer, title: e.target.value })}
                className={fieldClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>Description (optional)</label>
              <textarea
                placeholder="Brief description of your role..."
                value={newCareer.description}
                onChange={(e) => setNewCareer({ ...newCareer, description: e.target.value })}
                rows={3}
                className={`${fieldClass} resize-none`}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className={labelClass}>Start date</label>
                <input
                  type="date"
                  value={newCareer.startDate}
                  onChange={(e) => setNewCareer({ ...newCareer, startDate: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className={labelClass}>End date</label>
                <input
                  type="date"
                  value={newCareer.endDate}
                  onChange={(e) => setNewCareer({ ...newCareer, endDate: e.target.value })}
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => editingCareerId === 'new' ? handleAddCareer() : handleUpdateCareer(editingCareerId)}
                className="rounded-full bg-[#0B1E6B] px-[26px] py-3 text-sm font-extrabold text-white transition-colors hover:bg-[#132a8a]"
              >
                {editingCareerId === 'new' ? 'Save career' : 'Update career'}
              </button>
              <button type="button" onClick={resetForms} className="text-sm font-extrabold text-[#C71E7B] hover:underline">
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="mt-[22px] space-y-3">
          {careers.map((career) => {
            const isTemp = career.id?.startsWith?.('temp-');
            const start = formatDate(career.startDate);
            const end = career.endDate ? formatDate(career.endDate) : 'Present';
            return (
              <div
                key={career.id}
                className={`flex flex-col gap-4 rounded-[22px] border-2 bg-white p-5 sm:flex-row sm:items-start sm:justify-between ${isTemp ? 'border-dashed border-[#0B1E6B]/30' : 'border-[#0B1E6B]/15'}`}
              >
                <div className="max-w-2xl space-y-1.5">
                  <h3 className="font-grotesque text-lg font-extrabold text-[#0B1E6B]">{career.title}</h3>
                  {(start || career.endDate) && (
                    <p className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#4A5588]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FF4FA3]" />
                      {start}{start && ' — '}{end}
                    </p>
                  )}
                  {career.description && (
                    <p className="whitespace-pre-line text-sm leading-relaxed text-[#4A5588]">{career.description}</p>
                  )}
                </div>

                <div className="flex flex-none items-center gap-4">
                  {!isTemp && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCareerId(career.id);
                        setNewCareer({
                          title: career.title,
                          description: career.description || '',
                          startDate: career.startDate?.split('T')[0] || '',
                          endDate: career.endDate?.split('T')[0] || ''
                        });
                      }}
                      className="text-xs font-extrabold text-[#0B1E6B] hover:text-[#C71E7B]"
                    >
                      Edit
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteCareer(career.id)}
                    className="text-xs font-extrabold text-[#C71E7B] hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}

          {careers.length === 0 && (
            <button
              type="button"
              onClick={() => { resetForms(); setEditingCareerId('new'); }}
              className="flex w-full items-center justify-center gap-2 rounded-[22px] border-[3px] border-dashed border-[#0B1E6B]/40 bg-[#FFEAF4] px-5 py-6 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:border-[#FF4FA3]"
            >
              <Plus className="h-5 w-5" /> Add your first career entry
            </button>
          )}
        </div>
      </div>

      {/* Courses */}
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-grotesque text-[28px] font-extrabold text-[#0B1E6B]">Courses & training</h2>
          <div className="flex flex-wrap items-center gap-2">
            <span className={chipClass}>{courses.length} {courses.length === 1 ? 'course' : 'courses'}</span>
            {!editingCourseId && (
              <button
                type="button"
                onClick={() => { resetForms(); setEditingCourseId('new'); }}
                className={addPillClass}
              >
                <Plus className="h-4 w-4" /> Add course
              </button>
            )}
          </div>
        </div>

        {editingCourseId && (
          <div className="mt-5 space-y-4 rounded-[24px] bg-[#FFEAF4] p-5">
            <div className="flex items-center gap-2 font-grotesque text-lg font-extrabold text-[#0B1E6B]">
              <GraduationCap className="h-5 w-5 text-[#C71E7B]" />
              {editingCourseId === 'new' ? 'Add course' : 'Edit course'}
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>Course title *</label>
              <input
                type="text"
                placeholder="e.g. Acting Masterclass"
                value={newCourse.title}
                onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                className={fieldClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className={labelClass}>Institution (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. New York Film Academy"
                  value={newCourse.institution}
                  onChange={(e) => setNewCourse({ ...newCourse, institution: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className={labelClass}>Year *</label>
                <input
                  type="number"
                  placeholder="2026"
                  value={newCourse.year}
                  onChange={(e) => setNewCourse({ ...newCourse, year: e.target.value })}
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => editingCourseId === 'new' ? handleAddCourse() : handleUpdateCourse(editingCourseId)}
                className="rounded-full bg-[#0B1E6B] px-[26px] py-3 text-sm font-extrabold text-white transition-colors hover:bg-[#132a8a]"
              >
                {editingCourseId === 'new' ? 'Save course' : 'Update course'}
              </button>
              <button type="button" onClick={resetForms} className="text-sm font-extrabold text-[#C71E7B] hover:underline">
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="mt-[22px] grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {courses.map((course) => (
            <div
              key={course.id}
              className="flex flex-col justify-between gap-4 rounded-[22px] border-2 border-[#0B1E6B]/15 bg-white p-5"
            >
              <div className="space-y-1.5">
                <span className="inline-block rounded-full bg-[#FFEAF4] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[1px] text-[#C71E7B]">
                  Course
                </span>
                <h3 className="font-grotesque text-lg font-extrabold text-[#0B1E6B]">{course.title}</h3>
                {course.institution && <p className="text-sm font-bold text-[#4A5588]">{course.institution}</p>}
                {course.year && <p className="text-xs font-bold text-[#4A5588]">Year: {course.year}</p>}
              </div>

              <div className="flex items-center gap-4 border-t border-[#0B1E6B]/10 pt-3">
                <button
                  type="button"
                  onClick={() => { setEditingCourseId(course.id); setNewCourse({ title: course.title, institution: course.institution || '', year: course.year || '' }); }}
                  className="text-xs font-extrabold text-[#0B1E6B] hover:text-[#C71E7B]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCourse(course.id)}
                  aria-label="Delete course"
                  className="ml-auto flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0B1E6B] text-[#0B1E6B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {courses.length === 0 && (
          <button
            type="button"
            onClick={() => { resetForms(); setEditingCourseId('new'); }}
            className="mt-[22px] flex w-full items-center justify-center gap-2 rounded-[22px] border-[3px] border-dashed border-[#0B1E6B]/40 bg-[#FFEAF4] px-5 py-6 text-sm font-extrabold text-[#0B1E6B] transition-colors hover:border-[#FF4FA3]"
          >
            <Plus className="h-5 w-5" /> Add your first course
          </button>
        )}
      </div>
    </div>
  );
};

export default CareerCourseTab;
