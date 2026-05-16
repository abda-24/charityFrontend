import { useState, useEffect } from 'react';
import notify from '../../utils/notify';
import volunteeringService from '../../services/volunteering.service';
import { extractErrorMessage } from '../../api/client';

const VolunteerLog = () => {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  // Certificate modal state
  const [certVolunteer, setCertVolunteer] = useState(null);
  const [certTitle, setCertTitle] = useState('');
  const [certSubmitting, setCertSubmitting] = useState(false);

  const reload = async () => {
    const data = await volunteeringService.getTopVolunteers(10);
    setVolunteers(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await volunteeringService.getTopVolunteers(10);
        if (active) setVolunteers(Array.isArray(data) ? data : []);
      } catch (error) {
        if (active) notify.error(extractErrorMessage(error, 'فشل تحميل المتطوعين'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const openCertModal = (vol) => {
    setCertVolunteer(vol);
    setCertTitle('');
  };
  const closeCertModal = () => {
    setCertVolunteer(null);
    setCertTitle('');
  };

  const submitCert = async (e) => {
    e.preventDefault();
    if (!certTitle.trim() || !certVolunteer) return;
    try {
      setCertSubmitting(true);
      await volunteeringService.grantCertificate({
        volunteerId: certVolunteer.volunteerId,
        title: certTitle.trim(),
      });
      notify.success(`تم منح الشهادة لـ ${certVolunteer.fullName}`);
      closeCertModal();
      await reload();
    } catch (error) {
      notify.error(extractErrorMessage(error, 'فشل منح الشهادة'));
    } finally {
      setCertSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  const totalAccepted = volunteers.reduce((s, v) => s + (v.acceptedApplicationsCount || 0), 0);
  const totalHours = volunteers.reduce((s, v) => s + (v.totalHours || 0), 0);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 p-margin-desktop space-y-10">

      {/* Summary Stats */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsTile label="عدد المتطوعين النشطين" value={volunteers.length} trend="أعلى 10 متطوع" icon="emoji_events" color="text-primary" />
        <StatsTile label="إجمالي المشاركات المقبولة" value={totalAccepted} progress={Math.min(100, totalAccepted * 5)} />
        <StatsTile label="إجمالي ساعات التطوع" value={totalHours} subLabel="ساعة لجميع المتطوعين" color="text-tertiary" />
        <StatsTile label="آخر تحديث" value="آني" subLabel="القائمة محدّثة لحظياً" theme="dark" />
      </section>

      {/* Top Volunteers Table */}
      <section className="bg-surface/80 backdrop-blur-xl rounded-2xl shadow-sm border border-outline-variant/30 overflow-hidden">

        <div className="p-8 border-b border-outline-variant/30 flex justify-between items-center bg-surface-container-lowest">
          <div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">أعلى 10 متطوعين</h3>
            <p className="text-on-surface-variant text-sm opacity-70">القائمة مرتبة حسب عدد المشاركات المقبولة</p>
          </div>
          <span className="bg-primary-container/40 text-primary px-4 py-1 rounded-full text-label-caps font-bold shadow-sm">
            {volunteers.length} متطوع
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">

            <thead>
              <tr className="bg-surface-container-low/50 border-b border-outline-variant/30">
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">الترتيب</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">المتطوع</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">البريد الإلكتروني</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest text-center">المشاركات المقبولة</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest text-center">ساعات التطوع</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest text-left">الإجراءات</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-outline-variant/10">
              {volunteers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-16 text-center text-on-surface-variant opacity-70">
                    لا توجد بيانات متطوعين حالياً
                  </td>
                </tr>
              ) : (
                volunteers.map((vol, idx) => (
                  <VolunteerRow
                    key={vol.volunteerId}
                    rank={idx + 1}
                    volunteer={vol}
                    onGrantCert={() => openCertModal(vol)}
                  />
                ))
              )}
            </tbody>

          </table>
        </div>

      </section>

      {/* Grant Certificate Modal */}
      {certVolunteer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-outline-variant">

            <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface-container-lowest">
              <h3 className="font-headline-sm text-headline-sm text-primary flex items-center gap-2">
                <span className="material-symbols-outlined">workspace_premium</span>
                منح شهادة لـ {certVolunteer.fullName}
              </h3>
              <button
                type="button"
                onClick={closeCertModal}
                className="text-on-surface-variant hover:text-error transition-colors w-9 h-9 rounded-full hover:bg-surface-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={submitCert} className="p-6 space-y-5 text-right">
              <div>
                <label className="block text-sm font-bold text-on-surface mb-2">عنوان الشهادة</label>
                <input
                  value={certTitle}
                  onChange={(e) => setCertTitle(e.target.value)}
                  type="text"
                  required
                  autoFocus
                  placeholder="مثلاً: شهادة تقدير لإسهامات استثنائية"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <p className="text-xs text-on-surface-variant mt-2">
                  ستظهر هذه الشهادة في صفحة "شهاداتي" عند المتطوع، وسيستطيع تحميلها كـ PDF.
                </p>
              </div>

              <div className="flex gap-3 justify-end pt-2 border-t border-outline-variant/50">
                <button
                  type="button"
                  onClick={closeCertModal}
                  disabled={certSubmitting}
                  className="px-6 py-3 bg-surface-container-high text-on-surface-variant font-bold rounded-xl hover:bg-surface-container-highest transition-colors disabled:opacity-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={certSubmitting || !certTitle.trim()}
                  className="px-8 py-3 bg-primary text-on-primary font-bold rounded-xl shadow-md hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {certSubmitting && <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
                  منح الشهادة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

const VolunteerRow = ({ rank, volunteer, onGrantCert }) => {
  const initial = (volunteer.fullName || 'م').charAt(0);
  return (
    <tr className="hover:bg-surface-container-low transition-colors group">
      <td className="px-8 py-6">
        <span className={`inline-flex items-center justify-center w-9 h-9 rounded-full font-bold text-sm ${
          rank === 1 ? 'bg-yellow-100 text-yellow-700' :
          rank === 2 ? 'bg-gray-200 text-gray-700' :
          rank === 3 ? 'bg-amber-100 text-amber-700' :
          'bg-surface-container-high text-on-surface-variant'
        }`}>
          #{rank}
        </span>
      </td>
      <td className="px-8 py-6">
        <div className="flex items-center gap-3">
          {volunteer.profilePictureUrl ? (
            <img
              src={volunteer.profilePictureUrl}
              alt={volunteer.fullName}
              className="w-10 h-10 rounded-full object-cover border border-outline-variant"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary font-bold">
              {initial}
            </div>
          )}
          <span className="text-sm font-bold text-on-surface">{volunteer.fullName}</span>
        </div>
      </td>
      <td className="px-8 py-6 text-sm text-on-surface-variant opacity-80" dir="ltr">
        {volunteer.email || '—'}
      </td>
      <td className="px-8 py-6 text-center">
        <span className="text-sm font-bold text-primary">{volunteer.acceptedApplicationsCount || 0}</span>
      </td>
      <td className="px-8 py-6 text-center">
        <span className="text-sm font-bold text-on-surface">{volunteer.totalHours || 0}</span>
      </td>
      <td className="px-8 py-6 text-left">
        <button
          onClick={onGrantCert}
          className="px-4 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold flex items-center gap-2 hover:opacity-90 transition-all shadow-sm"
        >
          <span className="material-symbols-outlined text-[16px]">workspace_premium</span>
          إضافة شهادة
        </button>
      </td>
    </tr>
  );
};

const StatsTile = ({ label, value, sub, trend, icon, progress, subLabel, color = "text-on-surface", theme = "light" }) => (
  <div className={`p-8 rounded-[24px] border border-outline-variant/30 shadow-sm flex flex-col gap-2 transition-all hover:shadow-md ${theme === 'dark' ? 'bg-primary text-on-primary border-primary/20 shadow-primary/20' : 'bg-surface/70 backdrop-blur-xl text-on-surface'}`}>
    <span className={`text-xs font-label-caps ${theme === 'dark' ? 'text-on-primary/70' : 'text-on-surface-variant'} uppercase tracking-widest`}>{label}</span>
    <div className="flex items-baseline gap-2">
      <span className={`font-display-lg text-headline-md ${color} ${theme === 'dark' ? 'text-white' : ''}`}>{value}</span>
      {sub && <span className={`text-sm font-bold ${theme === 'dark' ? 'text-white/80' : 'text-on-surface-variant'}`}>{sub}</span>}
    </div>
    {trend && (
      <div className="flex items-center gap-1 text-emerald-600 text-xs mt-2 font-bold">
        {icon && <span className="material-symbols-outlined text-sm font-bold">{icon}</span>}
        <span>{trend}</span>
      </div>
    )}
    {progress != null && (
      <div className="w-full bg-surface-container h-1.5 rounded-full mt-4 overflow-hidden shadow-inner">
        <div className="bg-primary h-full rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
      </div>
    )}
    {subLabel && <p className={`text-xs mt-2 font-medium ${theme === 'dark' ? 'text-white/70' : 'text-on-surface-variant'}`}>{subLabel}</p>}
  </div>
);

export default VolunteerLog;
