import { useState, useEffect } from 'react';
import ReceiptModal from '../../components/Modals/ReceiptModal';
import donationService from '../../services/donation.service';
import gamificationService from '../../services/gamification.service';
import volunteeringService from '../../services/volunteering.service';
import notify from '../../utils/notify';

// Status palette for the volunteer activity feed.
const VOL_STATUS = {
  Pending: { label: 'قيد المراجعة', color: 'bg-amber-100 text-amber-800', dot: 'bg-amber-500' },
  Accepted: { label: 'مقبول', color: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-500' },
  Rejected: { label: 'مرفوض', color: 'bg-error/10 text-error', dot: 'bg-error' },
};

const UserHistory = () => {
  const [activeTab, setActiveTab] = useState('donations'); // 'donations', 'volunteering'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [donations, setDonations] = useState([]);
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [hours, setHours] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [donationsData, statsData, appsData, hoursData] = await Promise.all([
          donationService.getHistory().catch(() => []),
          gamificationService.getMyStats().catch(() => null),
          volunteeringService.getMyApplications().catch(() => []),
          volunteeringService.getHoursTracker().catch(() => null),
        ]);
        if (!active) return;
        setDonations(Array.isArray(donationsData) ? donationsData : []);
        setStats(statsData);
        setApplications(Array.isArray(appsData) ? appsData : []);
        setHours(hoursData);
      } catch {
        if (active) notify.error('فشل جلب سجل الأنشطة');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const acceptedAppsCount = applications.filter((a) => a.status === 'Accepted').length;
  const totalVolunteerHours = hours?.totalHours ?? 0;

  if (loading) {
    return <div className="flex justify-center items-center min-h-[60vh]"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-display-lg text-display-lg text-primary mb-2 text-right">سجل الأنشطة</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant text-right">متابعة تفصيلية لأثرك وتاريخ مساهماتك</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-surface-container-high p-1 rounded-xl w-full md:w-auto">
          <button 
            onClick={() => setActiveTab('donations')}
            className={`flex-1 md:flex-none px-6 py-2 rounded-lg font-body-md transition-all duration-300 ${activeTab === 'donations' ? 'bg-surface shadow-sm text-primary font-bold' : 'text-on-surface-variant hover:bg-surface/50'}`}
          >
            سجل التبرعات
          </button>
          <button 
            onClick={() => setActiveTab('volunteering')}
            className={`flex-1 md:flex-none px-6 py-2 rounded-lg font-body-md transition-all duration-300 ${activeTab === 'volunteering' ? 'bg-surface shadow-sm text-primary font-bold' : 'text-on-surface-variant hover:bg-surface/50'}`}
          >
            سجل التطوع
          </button>
        </div>
      </div>

      {activeTab === 'donations' ? (
        <div className="space-y-8">
          {/* KPI Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            <div className="glass-panel rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-primary-container rounded-lg">
                  <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>account_balance_wallet</span>
                </div>
                <span className="font-label-caps text-label-caps text-primary bg-primary/10 px-3 py-1 rounded-full">+12% هذا الشهر</span>
              </div>
              <h3 className="font-body-md text-body-md text-on-surface-variant mb-1 text-right">إجمالي التبرعات</h3>
              <p className="font-display-lg text-display-lg text-on-surface font-bold text-right">{stats?.totalDonated ? stats.totalDonated.toLocaleString() : '14,500'} <span className="font-headline-sm text-headline-sm text-outline">ج.م</span></p>
            </div>
            <div className="glass-panel rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-secondary-container rounded-lg">
                  <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>diversity_3</span>
                </div>
              </div>
              <h3 className="font-body-md text-body-md text-on-surface-variant mb-1 text-right">المستفيدين المباشرين</h3>
              <p className="font-display-lg text-display-lg text-on-surface font-bold text-right">{stats?.beneficiariesHelped ? stats.beneficiariesHelped.toLocaleString() : '2,450'}</p>
            </div>
            <div className="glass-panel rounded-xl p-8 hover:-translate-y-1 transition-transform duration-300">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-tertiary-fixed rounded-lg">
                  <span className="material-symbols-outlined text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>insert_chart</span>
                </div>
              </div>
              <h3 className="font-body-md text-body-md text-on-surface-variant mb-1 text-right">المتوسط الشهري</h3>
              <p className="font-display-lg text-display-lg text-on-surface font-bold text-right">{stats?.monthlyAverage ? stats.monthlyAverage.toLocaleString() : '1,200'} <span className="font-headline-sm text-headline-sm text-outline">ج.م</span></p>
            </div>
          </div>

          {/* Transactions Table */}
          <div className="glass-panel rounded-xl overflow-hidden animate-in fade-in duration-700">
            <div className="p-6 border-b border-outline-variant/20 flex flex-col sm:flex-row justify-between items-center gap-4">
              <h2 className="font-headline-md text-headline-md text-on-surface text-right w-full">سجل المعاملات</h2>
              <div className="flex gap-2 w-full md:w-auto">
                <div className="relative flex-grow">
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline">search</span>
                  <input className="pr-10 pl-4 py-2 bg-surface rounded-lg border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary w-full sm:w-64 font-body-md text-body-md text-on-surface transition-colors outline-none" placeholder="البحث في المعاملات..." type="text"/>
                </div>
                <button className="px-4 py-2 border border-outline-variant rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors flex items-center gap-2 whitespace-nowrap">
                  <span className="material-symbols-outlined">filter_list</span>
                  تصفية
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead className="bg-surface-container-lowest">
                  <tr>
                    <th className="py-4 px-6 font-label-caps text-label-caps text-on-surface-variant uppercase">التاريخ</th>
                    <th className="py-4 px-6 font-label-caps text-label-caps text-on-surface-variant uppercase">الحملة</th>
                    <th className="py-4 px-6 font-label-caps text-label-caps text-on-surface-variant uppercase">المبلغ</th>
                    <th className="py-4 px-6 font-label-caps text-label-caps text-on-surface-variant uppercase text-center">الإجراء</th>
                    <th className="py-4 px-6 font-label-caps text-label-caps text-on-surface-variant uppercase text-center">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10">
                  {(donations.length > 0 ? donations : [
                    { date: '12 مايو 2024', campaign: 'كفالة يتيم - القاهرة', amount: '500 ج.م', status: 'مكتمل' },
                    { date: '05 مايو 2024', campaign: 'سقيا الماء - الصعيد', amount: '1,200 ج.م', status: 'مكتمل' },
                    { date: '28 أبريل 2024', campaign: 'عمليات العيون المبصرة', amount: '2,500 ج.م', status: 'قيد المعالجة' }
                  ]).map((row, idx) => (
                    <tr key={row.id || idx} className="hover:bg-surface-container-lowest transition-colors group">
                      <td className="py-4 px-6 font-body-md text-body-md text-on-surface">
                        {row.date || row.createdAt ? new Date(row.date || row.createdAt).toLocaleDateString('ar-EG') : row.date}
                      </td>
                      <td className="py-4 px-6 font-body-md text-body-md text-on-surface">{row.campaignName || row.campaign || 'حملة عامة'}</td>
                      <td className="py-4 px-6 font-body-md text-body-md text-on-surface font-semibold">{row.amount ? `${row.amount} ج.م` : row.amount}</td>
                      <td className="py-4 px-6 text-center">
                        <button 
                          onClick={() => setIsModalOpen(true)}
                          className="text-primary hover:underline font-body-md text-sm"
                        >
                          عرض التفاصيل
                        </button>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-flex items-center gap-1 font-label-caps text-[10px] px-2 py-1 rounded-full ${(row.status || 'مكتمل') === 'مكتمل' ? 'text-green-700 bg-green-100' : 'text-orange-700 bg-orange-100'}`}>
                          <span className="material-symbols-outlined text-[14px]">{(row.status || 'مكتمل') === 'مكتمل' ? 'check_circle' : 'pending'}</span>
                          {row.status || 'مكتمل'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-outline-variant/20 flex justify-center">
              <button className="text-primary font-body-md text-body-md hover:underline">عرض المزيد</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter animate-in fade-in duration-700">
          {/* Stats Column */}
          <div className="md:col-span-4 space-y-gutter">
            <div className="bg-surface-container-lowest rounded-xl p-8 soft-shadow border border-outline-variant/20 hover:-translate-y-1 transition-transform duration-300 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary-container/10 rounded-bl-full -mr-4 -mt-4"></div>
              <div className="flex items-start justify-between mb-6">
                <div className="text-right">
                  <p className="font-label-caps text-label-caps text-on-surface-variant mb-2">إجمالي ساعات التطوع</p>
                  <h2 className="font-display-xl text-display-xl text-primary">{Math.round(totalVolunteerHours)}</h2>
                </div>
                <div className="w-12 h-12 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container">
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>schedule</span>
                </div>
              </div>
              <p className="font-body-md text-body-md text-tertiary flex items-center gap-2 justify-end">
                {acceptedAppsCount} مشاركة مقبولة
                <span className="material-symbols-outlined text-sm">trending_up</span>
              </p>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-8 soft-shadow border border-outline-variant/20 flex flex-col items-center justify-center">
              <p className="font-label-caps text-label-caps text-on-surface-variant mb-6 self-start w-full text-right">الهدف السنوي</p>
              {(() => {
                const goal = 200;
                const pct = Math.min(100, Math.round((totalVolunteerHours / goal) * 100));
                const dashOffset = 282.7 - (282.7 * pct) / 100;
                return (
                  <>
                    <div className="relative w-40 h-40 mb-6">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle className="text-surface-variant" cx="50" cy="50" fill="none" r="45" stroke="currentColor" strokeWidth="8"></circle>
                        <circle className="text-primary" cx="50" cy="50" fill="none" r="45" stroke="currentColor" strokeDasharray="282.7" strokeDashoffset={dashOffset} strokeWidth="8"></circle>
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-headline-md text-headline-md text-primary">{pct}%</span>
                        <span className="font-label-caps text-label-caps text-on-surface-variant">مكتمل</span>
                      </div>
                    </div>
                    <div className="flex justify-between w-full font-body-md text-body-md text-on-surface-variant">
                      <span>{goal} ساعة</span>
                      <span>{Math.round(totalVolunteerHours)} ساعة</span>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Activity Log Column */}
          <div className="md:col-span-8 bg-surface-container-lowest rounded-xl p-8 soft-shadow border border-outline-variant/20">
            <div className="flex justify-between items-center mb-8 border-b border-outline-variant/20 pb-4">
              <h3 className="font-headline-md text-headline-md text-on-surface">الأنشطة الأخيرة</h3>
              <span className="font-body-md text-body-md text-on-surface-variant">{applications.length} مشاركة</span>
            </div>
            {applications.length === 0 ? (
              <div className="py-16 text-center text-on-surface-variant">
                <span className="material-symbols-outlined text-5xl opacity-40 mb-3 block">volunteer_activism</span>
                <p className="font-body-md">لم تشارك في أي فرصة تطوع بعد.</p>
              </div>
            ) : (
              <div className="space-y-6 relative before:absolute before:inset-y-0 before:right-6 before:w-0.5 before:bg-surface-variant">
                {applications.map((app) => {
                  const meta = VOL_STATUS[app.status] || VOL_STATUS.Pending;
                  return (
                    <div key={app.id} className="relative flex items-start gap-6 pl-4 group">
                      <div className={`absolute right-[21px] top-1 w-3 h-3 rounded-full border-4 border-surface-container-lowest group-hover:scale-125 transition-all duration-300 ${meta.dot}`}></div>
                      <div className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center z-10 mr-12 bg-primary-container text-on-primary-container">
                        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
                      </div>
                      <div className="flex-grow bg-surface rounded-lg p-6 border border-outline-variant/20 hover:shadow-md transition-shadow duration-300 text-right">
                        <div className="flex justify-between items-start mb-2 gap-2 flex-wrap">
                          <span className={`font-label-caps text-label-caps px-3 py-1 rounded-full ${meta.color}`}>{meta.label}</span>
                          <h4 className="font-headline-sm text-headline-sm text-on-surface">{app.opportunityTitle}</h4>
                        </div>
                        <div className="flex gap-4 font-body-md text-body-md text-outline justify-end mt-3">
                          <span className="flex items-center gap-1">{app.opportunityLocation || '—'} <span className="material-symbols-outlined text-sm">location_on</span></span>
                          <span className="flex items-center gap-1">
                            {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString('ar-EG') : '—'}
                            <span className="material-symbols-outlined text-sm">calendar_month</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal */}
      <ReceiptModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
};

export default UserHistory;
