import { useState, useEffect } from 'react';
import adminService from '../../services/admin.service';
import notify from '../../utils/notify';
import { extractErrorMessage } from '../../api/client';

// Centralised status presentation — same palette used elsewhere in admin views.
const ORG_STATUS_META = {
  Pending: { label: 'قيد المراجعة', cls: 'bg-primary/10 text-primary border-primary/20' },
  UnderReview: { label: 'قيد التدقيق', cls: 'bg-secondary/10 text-secondary border-secondary/20' },
  Approved: { label: 'تمت الموافقة', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  Rejected: { label: 'تم الرفض', cls: 'bg-error/10 text-error border-error/20' },
  MoreInfoRequired: { label: 'بانتظار نواقص', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
};

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [orgRequests, setOrgRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, orgRes] = await Promise.all([
          adminService.getStatistics(),
          adminService.getBeneficiaryRequests({ role: 'Organization', pageSize: 100 }),
        ]);
        const stats = statsRes?.data ?? statsRes ?? {};
        setTransactions(stats.recentTransactions ?? []);
        const items = orgRes?.data?.items ?? orgRes?.items ?? (Array.isArray(orgRes) ? orgRes : []);
        setOrgRequests(items);
      } catch (error) {
        notify.error(extractErrorMessage(error, 'فشل تحميل سجل المعاملات'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalVolume = transactions.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
  const successfulCount = transactions.length;
  const averageValue = successfulCount ? Math.round(totalVolume / successfulCount) : 0;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 p-margin-desktop space-y-10">
      {/* Summary Stats */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsTile label="إجمالي حجم المعاملات" value={totalVolume.toLocaleString('ar-EG')} sub="ج.م" trend="آخر المعاملات" icon="trending_up" color="text-primary" />
        <StatsTile label="المعاملات الناجحة" value={successfulCount} progress={94} />
        <StatsTile label="العمليات المعلقة" value="0" subLabel="تتطلب مراجعة يدوية" color="text-tertiary" />
        <StatsTile label="متوسط القيمة" value={averageValue.toLocaleString('ar-EG')} sub="ج.م" subLabel="لكل عملية تبرع" theme="dark" />
      </section>

      {/* Ledger Table */}
      <section className="bg-surface/80 backdrop-blur-xl rounded-2xl shadow-sm border border-outline-variant/30 overflow-hidden">
        <div className="p-8 border-b border-outline-variant/30 flex justify-between items-center bg-surface-container-lowest">
          <div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">سجل المعاملات المالية</h3>
            <p className="text-on-surface-variant text-sm opacity-70">عرض شامل لكافة التحويلات المالية عبر المنصة</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-6 py-2 border border-outline-variant rounded-xl hover:bg-surface-container-high transition-all text-sm font-bold shadow-sm">
              <span className="material-symbols-outlined text-sm">filter_list</span> تصفية
            </button>
            <button className="flex items-center gap-2 px-6 py-2 bg-primary text-on-primary rounded-xl shadow-lg hover:opacity-90 transition-all text-sm font-bold">
              <span className="material-symbols-outlined text-sm">download</span> تصدير البيانات
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-surface-container-low/50 border-b border-outline-variant/30">
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">معرف المعاملة</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">التاريخ والوقت</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">المبلغ (EGP)</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">المرسل</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">المستفيد</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest text-center">الحالة</th>
                <th className="px-8 py-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-8 py-12 text-center text-on-surface-variant opacity-70">لا توجد معاملات لعرضها</td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <LedgerRow
                    key={tx.id}
                    id={`#TRX-${tx.id}`}
                    date={tx.date ? new Date(tx.date).toLocaleDateString('ar-EG') : '—'}
                    time={tx.date ? new Date(tx.date).toLocaleTimeString('ar-EG') : ''}
                    amount={Number(tx.amount || 0).toLocaleString('ar-EG')}
                    sender={tx.donorName || 'متبرع'}
                    recipient={tx.campaignTitle || 'تبرع عام'}
                    status="ناجحة"
                    statusType="success"
                    initial={(tx.donorName || 'م').charAt(0)}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="px-8 py-5 bg-surface-container-low/20 border-t border-outline-variant/20 flex justify-between items-center">
          <div className="flex gap-2">
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-outline-variant text-primary font-bold bg-primary-fixed shadow-sm">1</button>
          </div>
          <span className="text-sm text-on-surface-variant opacity-70">عرض {transactions.length} معاملة</span>
        </div>
      </section>

      {/* Organization Requests Log */}
      <section className="bg-surface/80 backdrop-blur-xl rounded-2xl shadow-sm border border-outline-variant/30 overflow-hidden">
        <div className="p-8 border-b border-outline-variant/30 flex justify-between items-center bg-surface-container-lowest">
          <div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">سجل طلبات المنظمات</h3>
            <p className="text-on-surface-variant text-sm opacity-70">كل طلبات الحملات المقدّمة من المنظمات الخيرية وحالتها الحالية</p>
          </div>
          <span className="bg-secondary-container/40 text-secondary px-4 py-1 rounded-full text-label-caps font-bold shadow-sm">
            {orgRequests.length} طلب
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-surface-container-low/50 border-b border-outline-variant/30">
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">رقم الطلب</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">المنظمة</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">عنوان الحملة</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">النوع</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">القيمة المطلوبة</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest text-center">الحالة</th>
                <th className="px-8 py-5 font-label-caps text-xs text-on-surface-variant uppercase tracking-widest">التاريخ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10">
              {orgRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-8 py-12 text-center text-on-surface-variant opacity-70">لا توجد طلبات منظمات بعد</td>
                </tr>
              ) : (
                orgRequests.map((r) => {
                  const isVol = r.desiredCampaignType === 1;
                  const meta = ORG_STATUS_META[r.status] || ORG_STATUS_META.Pending;
                  return (
                    <tr key={r.id} className="hover:bg-surface-container-low transition-colors group">
                      <td className="px-8 py-6">
                        <span className="text-sm font-mono text-primary font-bold opacity-80 group-hover:opacity-100">#OR-{r.id}</span>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-sm font-bold text-on-surface">{r.beneficiaryName || 'منظمة'}</span>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-sm text-on-surface-variant">{r.title || '—'}</span>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${isVol ? 'bg-secondary/10 text-secondary border-secondary/20' : 'bg-primary/10 text-primary border-primary/20'}`}>
                          {isVol ? 'تطوعية' : 'تبرعية'}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-sm font-bold text-on-surface tracking-tight">
                          {isVol
                            ? `${Number(r.requestedAmount || 0)} متطوع`
                            : `${Number(r.requestedAmount || 0).toLocaleString('ar-EG')} ج.م`}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className={`px-4 py-1 rounded-full text-xs font-bold border shadow-sm ${meta.cls}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-sm text-on-surface-variant opacity-80">
                          {r.createdAt ? new Date(r.createdAt).toLocaleDateString('ar-EG') : '—'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Illustration & AI Reports Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-24">
        <div className="bg-surface/50 backdrop-blur-xl p-10 rounded-[32px] border border-outline-variant/30 flex flex-col items-center justify-center text-center overflow-hidden relative shadow-sm group">
          <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative z-10">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 mx-auto shadow-inner">
              <span className="material-symbols-outlined text-4xl text-primary">shield</span>
            </div>
            <h4 className="font-headline-sm text-headline-sm mb-3">أمن المعاملات</h4>
            <p className="text-on-surface-variant max-w-sm opacity-80">كافة المعاملات مشفرة ومحمية بمعايير الأمان العالمية لضمان وصول التبرعات لمستحقيها بكل أمان.</p>
          </div>
        </div>
        <div className="p-10 rounded-[32px] bg-primary text-on-primary overflow-hidden relative shadow-xl shadow-primary/20 flex flex-col justify-between group">
          <div className="relative z-10">
            <h4 className="font-headline-sm text-headline-sm mb-4">تقارير الذكاء الاصطناعي</h4>
            <p className="opacity-90 max-w-sm mb-8 leading-relaxed">يمكنك الآن إنشاء تقارير تحليلية متقدمة لأنماط التبرع الشهرية باستخدام أدوات التحليل الذكي المدمجة.</p>
          </div>
          <button className="w-fit px-8 py-4 bg-white text-primary rounded-2xl font-bold flex items-center gap-3 shadow-lg hover:scale-105 active:scale-95 transition-all">
            <span className="material-symbols-outlined">auto_awesome</span>
            بدء التحليل الذكي
          </button>
          <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all duration-700"></div>
        </div>
      </section>
    </div>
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
        <span className="material-symbols-outlined text-sm font-bold">{icon}</span>
        <span>{trend}</span>
      </div>
    )}
    {progress && (
      <div className="w-full bg-surface-container h-1.5 rounded-full mt-4 overflow-hidden shadow-inner">
        <div className="bg-primary h-full rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
      </div>
    )}
    {subLabel && <p className={`text-xs mt-2 font-medium ${theme === 'dark' ? 'text-white/70' : 'text-on-surface-variant'}`}>{subLabel}</p>}
  </div>
);

const LedgerRow = ({ id, date, time, amount, sender, recipient, status, statusType, initial }) => {
  const statusColors = {
    success: "bg-emerald-100 text-emerald-800 border-emerald-200",
    error: "bg-error-container text-on-error-container border-error/20"
  };

  return (
    <tr className="hover:bg-surface-container-low transition-colors group">
      <td className="px-8 py-6">
        <span className="text-sm font-mono text-primary font-bold opacity-80 group-hover:opacity-100 transition-opacity">{id}</span>
      </td>
      <td className="px-8 py-6">
        <div className="flex flex-col">
          <span className="text-sm font-bold text-on-surface">{date}</span>
          <span className="text-xs text-on-surface-variant opacity-60">{time}</span>
        </div>
      </td>
      <td className="px-8 py-6">
        <span className="text-sm font-bold text-on-surface tracking-tight">{amount}</span>
      </td>
      <td className="px-8 py-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-[10px] font-bold text-primary shadow-sm border border-white">{initial}</div>
          <span className="text-sm font-medium text-on-surface">{sender}</span>
        </div>
      </td>
      <td className="px-8 py-6">
        <span className="text-sm text-on-surface-variant opacity-80">{recipient}</span>
      </td>
      <td className="px-8 py-6 text-center">
        <span className={`px-4 py-1 rounded-full text-xs font-bold border shadow-sm ${statusColors[statusType]}`}>{status}</span>
      </td>
      <td className="px-8 py-6 text-left">
        <button className="p-2 opacity-0 group-hover:opacity-100 transition-all hover:bg-surface-container-high rounded-lg text-on-surface-variant">
          <span className="material-symbols-outlined">more_vert</span>
        </button>
      </td>
    </tr>
  );
};

export default TransactionHistory;
