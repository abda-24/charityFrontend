import { useState, useEffect } from 'react';
import adminService from '../../services/admin.service';
import notify from '../../utils/notify';
import { extractErrorMessage } from '../../api/client';

const UserReports = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = async () => {
    try {
      const res = await adminService.getAnalytics();
      setAnalytics(res?.data ?? res ?? null);
    } catch (error) {
      notify.error(extractErrorMessage(error, 'فشل تحميل التحليلات'));
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await adminService.getAnalytics();
        if (active) setAnalytics(res?.data ?? res ?? null);
      } catch (error) {
        if (active) notify.error(extractErrorMessage(error, 'فشل تحميل التحليلات'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const totalRevenue = Number(analytics?.totalRevenue || 0);
  const growth = Number(analytics?.growthPercentage || 0);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto space-y-12 pb-24">
      {/* Hero Analytics */}
      <section className="bg-gradient-to-br from-primary to-primary-container p-12 rounded-[40px] text-on-primary overflow-hidden relative shadow-2xl shadow-primary/30">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-[100px]"></div>
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-display-lg text-display-lg mb-4">تحليلات الأثر الذكية</h2>
            <p className="text-on-primary/80 font-body-lg mb-8 leading-relaxed">اكتشف كيف ينمو مجتمعك من خلال رؤى مدعومة بالذكاء الاصطناعي. نحن نقوم بتحليل البيانات لنقدم لك أفضل التوصيات.</p>
            <div className="flex gap-4">
              <button onClick={loadAnalytics} className="px-8 py-3 bg-white text-primary rounded-2xl font-bold flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95 transition-all">
                <span className="material-symbols-outlined">analytics</span>
                تحديث التقرير
              </button>
              <button className="px-8 py-3 bg-primary-fixed text-primary rounded-2xl font-bold flex items-center gap-2 shadow-lg hover:bg-white transition-all">
                <span className="material-symbols-outlined">ios_share</span>
                مشاركة
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <MetricTile label="معدل النمو" value={`${growth}%`} icon="trending_up" color="text-white" />
            <MetricTile label="نقاط التفاعل" value="8.9" icon="star" color="text-white" />
            <MetricTile label="رضا المستخدمين" value="96%" icon="sentiment_satisfied" color="text-white" />
            <MetricTile label="وقت الاستجابة" value="1.2h" icon="speed" color="text-white" />
          </div>
        </div>
      </section>

      {/* Reports Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: List of Reports */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-surface-container-lowest p-8 rounded-3xl border border-outline-variant shadow-sm backdrop-blur-xl">
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-6 flex justify-between items-center">
              التقارير المحفوظة
              <button className="p-2 hover:bg-surface-container-high rounded-full transition-colors"><span className="material-symbols-outlined text-sm">add</span></button>
            </h3>
            <div className="space-y-4">
              <ReportItem title="تحليل التبرعات السنوي 2023" date="12 مايو 2024" type="PDF" active />
              <ReportItem title="تقرير نشاط المتطوعين - الربع الأول" date="05 مايو 2024" type="XLS" />
              <ReportItem title="توزيع الفئات المستفيدة" date="28 أبريل 2024" type="DOC" />
              <ReportItem title="مقارنة الأداء الشهري - رمضان" date="15 أبريل 2024" type="PDF" />
            </div>
          </div>
          <div className="bg-secondary-container/20 p-8 rounded-3xl border border-secondary-container/30">
            <h4 className="font-bold text-on-secondary-container mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">lightbulb</span> نصيحة ذكية
            </h4>
            <p className="text-sm text-on-secondary-container/80 leading-relaxed">
              لقد زاد تفاعل المستخدمين بنسبة 15% عند استخدام الرسائل المباشرة. جرب تفعيل حملة رسائل جديدة هذا الأسبوع.
            </p>
          </div>
        </div>

        {/* Right Column: Visual Report Canvas */}
        <div className="lg:col-span-2 bg-surface/80 backdrop-blur-xl rounded-3xl border border-outline-variant/30 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
          <div className="p-8 border-b border-outline-variant flex justify-between items-center">
            <div>
              <h3 className="font-headline-sm text-headline-sm">تحليل إيرادات آخر 30 يوماً</h3>
              <p className="text-sm text-on-surface-variant opacity-70">إجمالي التبرعات الناجحة خلال الشهر الأخير</p>
            </div>
            <div className="flex gap-2">
              <button className="p-2 hover:bg-surface-container-high rounded-lg"><span className="material-symbols-outlined">print</span></button>
              <button className="p-2 hover:bg-surface-container-high rounded-lg"><span className="material-symbols-outlined">fullscreen</span></button>
            </div>
          </div>
          <div className="flex-1 p-10 flex flex-col items-center justify-center text-center">
            {/* Visual Placeholder for a Chart or Visualization */}
            <div className="w-full max-w-lg aspect-square relative flex items-center justify-center">
              {/* Fake Donut Chart */}
              <div className="absolute w-full h-full rounded-full border-[30px] border-surface-container-low"></div>
              <div className="absolute w-full h-full rounded-full border-[30px] border-primary border-t-transparent border-l-transparent rotate-45 shadow-lg"></div>
              <div className="absolute w-full h-full rounded-full border-[30px] border-secondary border-b-transparent border-r-transparent -rotate-12"></div>
              <div className="z-10 bg-white p-8 rounded-full shadow-2xl border border-outline-variant/10">
                <p className="text-label-caps text-on-surface-variant uppercase tracking-widest mb-1">الإجمالي</p>
                <h4 className="text-headline-md font-display-xl text-primary font-bold">{totalRevenue.toLocaleString('ar-EG')}</h4>
                <p className="text-xs text-on-surface-variant font-bold text-emerald-600">+{growth}% نمو</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-12 mt-12 w-full max-w-2xl">
              <ChartLegend color="bg-primary shadow-primary/20" label="متبرعون جدد" percent="45%" />
              <ChartLegend color="bg-secondary shadow-secondary/20" label="متبرعون دائمون" percent="35%" />
              <ChartLegend color="bg-surface-container-high shadow-inner" label="أخرى" percent="20%" />
            </div>
          </div>
          <div className="p-8 bg-surface-container-low/30 border-t border-outline-variant flex justify-center">
            <button className="text-primary font-bold flex items-center gap-2 hover:underline">
              عرض التفاصيل المعقدة للبيانات
              <span className="material-symbols-outlined">arrow_left_alt</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

const MetricTile = ({ label, value, icon, color }) => (
  <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10 hover:bg-white/20 transition-all cursor-default group shadow-sm">
    <span className="material-symbols-outlined text-white/60 mb-2 group-hover:scale-110 transition-transform">{icon}</span>
    <p className="text-xs text-white/70 uppercase tracking-widest font-label-caps mb-1">{label}</p>
    <h4 className={`text-headline-sm font-bold ${color}`}>{value}</h4>
  </div>
);

const ReportItem = ({ title, date, type, active }) => (
  <div className={`p-4 rounded-2xl flex items-center justify-between border transition-all cursor-pointer ${active ? 'bg-primary/5 border-primary shadow-sm' : 'bg-surface hover:bg-surface-container-low border-outline-variant/30'}`}>
    <div className="flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-[10px] shadow-inner ${type === 'PDF' ? 'bg-red-50 text-red-600 border border-red-100' : type === 'XLS' ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-blue-50 text-blue-600 border border-blue-100'}`}>
        {type}
      </div>
      <div>
        <p className={`text-sm font-bold ${active ? 'text-primary' : 'text-on-surface'}`}>{title}</p>
        <p className="text-[10px] text-on-surface-variant opacity-60">{date}</p>
      </div>
    </div>
    {active && <span className="material-symbols-outlined text-primary text-sm">check_circle</span>}
  </div>
);

const ChartLegend = ({ color, label, percent }) => (
  <div className="flex flex-col items-center gap-1">
    <div className={`w-3 h-3 rounded-full mb-2 ${color}`}></div>
    <span className="text-xs font-bold text-on-surface">{percent}</span>
    <span className="text-[10px] text-on-surface-variant opacity-70 text-center">{label}</span>
  </div>
);

export default UserReports;
