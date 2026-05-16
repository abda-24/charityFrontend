import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import notify from '../../utils/notify';
import volunteeringService from '../../services/volunteering.service';
import { useAuth } from '../../hooks/useAuth';
import { hoursBetween, formatDate } from '../../utils/parse';

// Opens a styled certificate in a new window and triggers the print dialog —
// the user can then choose "Save as PDF" from the browser. Avoids pulling in
// any heavy PDF generation library.
const printCertificate = (cert, recipientName) => {
  const issuedDate = cert.issuedAt
    ? new Date(cert.issuedAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })
    : '';
  const subtitle = cert.opportunityTitle || cert.title || 'شهادة تطوع';
  const w = window.open('', '_blank', 'width=900,height=650');
  if (!w) return;
  w.document.write(`<!doctype html>
<html dir="rtl" lang="ar"><head>
<meta charset="utf-8"/>
<title>شهادة تقدير - ${recipientName}</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap" rel="stylesheet"/>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Cairo', sans-serif; background: #f5f5f7; padding: 40px; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
  .cert {
    background: #fff;
    border: 12px double #6750a4;
    padding: 60px 80px;
    width: 800px;
    max-width: 100%;
    text-align: center;
    box-shadow: 0 20px 60px rgba(0,0,0,0.15);
    position: relative;
  }
  .cert::before, .cert::after {
    content: ''; position: absolute; width: 80px; height: 80px;
    border: 4px solid #6750a4; opacity: 0.4;
  }
  .cert::before { top: 24px; right: 24px; border-bottom: none; border-left: none; }
  .cert::after  { bottom: 24px; left: 24px; border-top: none; border-right: none; }
  .seal { font-size: 64px; color: #6750a4; margin-bottom: 16px; }
  .header { color: #6750a4; font-size: 14px; letter-spacing: 6px; font-weight: 700; margin-bottom: 8px; }
  .title { font-size: 44px; font-weight: 900; color: #1a1a2e; margin-bottom: 24px; }
  .body { font-size: 18px; color: #4a4a5e; line-height: 2; margin-bottom: 32px; }
  .name {
    font-size: 36px; font-weight: 700; color: #6750a4;
    margin: 24px 0; padding: 12px 0;
    border-bottom: 2px solid #6750a4; display: inline-block; min-width: 60%;
  }
  .reason { font-size: 20px; font-weight: 600; color: #2a2a3e; margin: 24px 0; }
  .footer { display: flex; justify-content: space-between; margin-top: 48px; font-size: 14px; color: #6a6a7e; }
  @media print {
    body { background: #fff; padding: 0; }
    .cert { box-shadow: none; border-radius: 0; }
  }
</style>
</head><body>
  <div class="cert">
    <div class="seal">🏆</div>
    <div class="header">شهادة تقدير</div>
    <div class="title">منصة الخير والتطوع</div>
    <div class="body">يشهد فريق المنصة بأن</div>
    <div class="name">${recipientName}</div>
    <div class="body">قد ساهم بفاعلية وتميّز في</div>
    <div class="reason">${subtitle}</div>
    <div class="footer">
      <div>تاريخ الإصدار: ${issuedDate}</div>
      <div>رقم الشهادة: #${cert.id}</div>
    </div>
  </div>
  <script>setTimeout(() => window.print(), 400);</script>
</body></html>`);
  w.document.close();
};

const FALLBACK_IMG = 'https://placehold.co/600x400/4f378a/ffffff?text=فرصة+تطوعية';

const STATUS_MAP = {
  Open: { label: 'متاح', cls: 'text-green-700 bg-green-50 border-green-200' },
  Closed: { label: 'مغلق', cls: 'text-red-700 bg-red-50 border-red-200' },
  Full: { label: 'ممتلئ', cls: 'text-amber-700 bg-amber-50 border-amber-200' },
};

const TABS = [
  { id: 'opportunities', label: 'الفرص المتاحة', icon: 'volunteer_activism' },
  { id: 'certificates', label: 'شهاداتي', icon: 'workspace_premium' },
  { id: 'hours', label: 'ساعات التطوع', icon: 'schedule' },
];

/* ══════════════════════════════════════════════
   Main Page
══════════════════════════════════════════════ */
const Volunteer = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('opportunities');
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [certificates, setCertificates] = useState([]);
  const [certsLoading, setCertsLoading] = useState(false);
  const [certsLoaded, setCertsLoaded] = useState(false);
  const [hoursData, setHoursData] = useState(null);
  const [hoursLoading, setHoursLoading] = useState(false);
  const [hoursLoaded, setHoursLoaded] = useState(false);

  useEffect(() => {
    volunteeringService
      .getAll()
      .then((data) => setOpportunities(Array.isArray(data) ? data : []))
      .catch(() => {
        notify.error('فشل تحميل الفرص التطوعية');
        setOpportunities([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const loadCertificates = useCallback(() => {
    if (certsLoaded) return;
    setCertsLoading(true);
    volunteeringService
      .getCertificates()
      .then((data) => setCertificates(Array.isArray(data) ? data : []))
      .catch(() => {
        notify.error('فشل تحميل الشهادات');
        setCertificates([]);
      })
      .finally(() => { setCertsLoading(false); setCertsLoaded(true); });
  }, [certsLoaded]);

  const loadHours = useCallback(() => {
    if (hoursLoaded) return;
    setHoursLoading(true);
    volunteeringService
      .getHoursTracker()
      .then((data) => setHoursData(data))
      .catch(() => {
        notify.error('فشل تحميل ساعات التطوع');
        setHoursData(null);
      })
      .finally(() => { setHoursLoading(false); setHoursLoaded(true); });
  }, [hoursLoaded]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'certificates') loadCertificates();
    if (tab === 'hours') loadHours();
  };

  const handleApply = async (id) => {
    setActionLoading(true);
    try {
      await volunteeringService.apply(id);
      setAppliedIds((prev) => new Set([...prev, id]));
      setOpportunities((prev) =>
        prev.map((o) =>
          o.id === id ? { ...o, joinedVolunteers: (o.joinedVolunteers ?? 0) + 1 } : o
        )
      );
      if (selected?.id === id) {
        setSelected((prev) => ({ ...prev, joinedVolunteers: (prev.joinedVolunteers ?? 0) + 1 }));
      }
      notify.success('تم التسجيل بنجاح!');
      setSelected(null);
    } catch (err) {
      notify.error(err?.response?.data?.message || 'حدث خطأ أثناء التسجيل');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async (id) => {
    setActionLoading(true);
    try {
      await volunteeringService.cancel(id);
      setAppliedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setOpportunities((prev) =>
        prev.map((o) =>
          o.id === id ? { ...o, joinedVolunteers: Math.max(0, (o.joinedVolunteers ?? 0) - 1) } : o
        )
      );
      if (selected?.id === id) {
        setSelected((prev) => ({
          ...prev,
          joinedVolunteers: Math.max(0, (prev.joinedVolunteers ?? 0) - 1),
        }));
      }
      notify.success('تم إلغاء التسجيل');
      setSelected(null);
    } catch (err) {
      notify.error(err?.response?.data?.message || 'حدث خطأ أثناء الإلغاء');
    } finally {
      setActionLoading(false);
    }
  };

  /* ── Skeleton ── */
  if (loading) {
    return (
      <div className="p-6 md:p-8">
        <div className="h-9 w-48 bg-surface-container animate-pulse rounded-xl mb-2" />
        <div className="h-5 w-72 bg-surface-container animate-pulse rounded-xl mb-10" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-surface rounded-2xl overflow-hidden border border-outline-variant/10 animate-pulse"
            >
              <div className="h-48 bg-surface-container" />
              <div className="p-6 space-y-3">
                <div className="h-5 bg-surface-container rounded-lg" />
                <div className="h-4 bg-surface-container rounded-lg w-3/4" />
                <div className="h-4 bg-surface-container rounded-lg w-1/2" />
                <div className="h-11 bg-surface-container rounded-xl mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-on-surface mb-2" style={{ fontFamily: 'Cairo' }}>
          التطوع
        </h1>
        <p className="text-on-surface-variant text-lg">كن جزءاً من التغيير الإيجابي في مجتمعك.</p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 mb-8 bg-surface-container-low p-1 rounded-2xl w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-surface text-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: activeTab === tab.id ? "'FILL' 1" : "'FILL' 0" }}>
              {tab.icon}
            </span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Tab: Opportunities ── */}
      {activeTab === 'opportunities' && (
        <>
          {opportunities.length > 0 && (
            <div className="grid grid-cols-3 gap-4 mb-8">
              <StatPill value={opportunities.length} label="إجمالي الفرص" valueClass="text-primary" />
              <StatPill value={opportunities.filter((o) => o.status === 'Open').length} label="متاحة الآن" valueClass="text-green-700" />
              <StatPill value={appliedIds.size} label="سجّلت فيها" valueClass="text-secondary" />
            </div>
          )}

          {opportunities.length === 0 && (
            <div className="bg-surface rounded-3xl border border-outline-variant/10 p-16 text-center shadow-sm">
              <div className="w-24 h-24 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-primary text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  volunteer_activism
                </span>
              </div>
              <h3 className="text-2xl font-bold text-on-surface mb-3" style={{ fontFamily: 'Cairo' }}>
                لا توجد فرص تطوعية حالياً
              </h3>
              <p className="text-on-surface-variant text-lg">سيتم إضافة فرص جديدة قريباً. ترقّب الإعلانات!</p>
            </div>
          )}

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            initial="hidden"
            animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }}
          >
            {opportunities.map((opp) => (
              <OpportunityCard key={opp.id} opportunity={opp} isApplied={appliedIds.has(opp.id)} onOpen={() => setSelected(opp)} />
            ))}
          </motion.div>
        </>
      )}

      {/* ── Tab: Certificates ── */}
      {activeTab === 'certificates' && (
        <CertificatesTab
          loading={certsLoading}
          certificates={certificates}
          recipientName={user?.fullName || 'متطوع'}
        />
      )}

      {/* ── Tab: Hours Tracker ── */}
      {activeTab === 'hours' && (
        <HoursTab loading={hoursLoading} data={hoursData} />
      )}

      {/* Detail modal */}
      <AnimatePresence>
        {selected && (
          <DetailModal
            opportunity={selected}
            isApplied={appliedIds.has(selected.id)}
            actionLoading={actionLoading}
            onApply={() => handleApply(selected.id)}
            onCancel={() => handleCancel(selected.id)}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

/* ══════════════════════════════════════════════
   Opportunity Card
══════════════════════════════════════════════ */
const OpportunityCard = ({ opportunity: opp, isApplied, onOpen }) => {
  const hours = hoursBetween(opp.startDate, opp.endDate);
  const seats = Math.max(0, (opp.requiredVolunteers ?? 0) - (opp.joinedVolunteers ?? 0));
  const status = STATUS_MAP[opp.status] ?? { label: opp.status ?? '—', cls: 'text-secondary bg-secondary/10 border-secondary/20' };
  const isOpen = opp.status === 'Open';

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 22 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
      }}
      onClick={onOpen}
      className="bg-surface rounded-2xl overflow-hidden border border-outline-variant/15 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer group flex flex-col"
    >
      {/* Cover */}
      <div className="relative h-48 overflow-hidden shrink-0">
        <img
          src={opp.coverImageUrl || FALLBACK_IMG}
          onError={(e) => {
            e.target.src = FALLBACK_IMG;
          }}
          alt={opp.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

        <span
          className={`absolute top-4 right-4 text-xs font-bold px-3 py-1 rounded-full border ${status.cls}`}
        >
          {status.label}
        </span>

        {isApplied && (
          <span className="absolute top-4 left-4 bg-green-600 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
            <span
              className="material-symbols-outlined leading-none"
              style={{ fontVariationSettings: "'FILL' 1", fontSize: '14px' }}
            >
              check_circle
            </span>
            مسجّل
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1">
        <h3
          className="font-bold text-on-surface text-lg mb-3 line-clamp-1"
          style={{ fontFamily: 'Cairo' }}
        >
          {opp.title}
        </h3>

        <div className="space-y-2 mb-4 flex-1">
          <InfoRow icon="location_on" text={opp.location || 'غير محدد'} />
          <InfoRow
            icon="calendar_today"
            text={formatDate(opp.startDate) || 'تاريخ غير محدد'}
          />
          {hours !== null && <InfoRow icon="schedule" text={`${hours} ساعة`} />}
          <InfoRow icon="groups" text={`${seats} مقعد متاح`} />
        </div>

        {/* CTA — stops propagation so clicking the card opens modal, not triggers apply */}
        <div
          className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border transition-all duration-200 ${
            isApplied
              ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
              : isOpen
              ? 'bg-primary text-white border-transparent hover:bg-primary/90 hover:shadow-md active:scale-95'
              : 'bg-surface-container text-on-surface-variant border-transparent cursor-not-allowed opacity-70'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <span
            className="material-symbols-outlined leading-none"
            style={{
              fontVariationSettings: isApplied ? "'FILL' 1" : "'FILL' 0",
              fontSize: '16px',
            }}
          >
            {isApplied ? 'check_circle' : isOpen ? 'send' : 'lock'}
          </span>
          {isApplied ? 'مسجّل · انقر لعرض التفاصيل' : isOpen ? 'تطوع الآن' : 'مغلق'}
        </div>
      </div>
    </motion.div>
  );
};

/* ══════════════════════════════════════════════
   Detail Modal
══════════════════════════════════════════════ */
const DetailModal = ({ opportunity: opp, isApplied, actionLoading, onApply, onCancel, onClose }) => {
  const hours = hoursBetween(opp.startDate, opp.endDate);
  const status = STATUS_MAP[opp.status] ?? { label: opp.status ?? '—', cls: 'text-secondary bg-secondary/10 border-secondary/20' };
  const isOpen = opp.status === 'Open';

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-black/70 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-surface w-full md:max-w-2xl max-h-[95vh] md:max-h-[90vh] overflow-y-auto md:rounded-3xl rounded-t-3xl shadow-2xl relative"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 z-30 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors"
        >
          <span className="material-symbols-outlined">close</span>
        </button>

        {/* Cover */}
        <div className="relative h-56 md:h-72 overflow-hidden rounded-t-3xl shrink-0">
          <img
            src={opp.coverImageUrl || FALLBACK_IMG}
            onError={(e) => {
              e.target.src = FALLBACK_IMG;
            }}
            alt={opp.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
          <div className="absolute bottom-5 right-5 text-white">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${status.cls}`}>
                {status.label}
              </span>
              {isApplied && (
                <span className="bg-green-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                  مسجّل
                </span>
              )}
            </div>
            <h2
              className="text-2xl md:text-3xl font-bold drop-shadow-lg"
              style={{ fontFamily: 'Cairo' }}
            >
              {opp.title}
            </h2>
            {opp.location && (
              <div className="flex items-center gap-1.5 text-white/80 mt-1 text-sm">
                <span className="material-symbols-outlined text-sm">location_on</span>
                {opp.location}
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8">
          {/* Info grid */}
          <div className="grid grid-cols-2 gap-4 mb-7">
            <InfoCard
              icon="calendar_today"
              title="تاريخ البداية"
              value={formatDate(opp.startDate) || '—'}
            />
            {hours !== null && (
              <InfoCard icon="schedule" title="مدة الفرصة" value={`${hours} ساعة`} />
            )}
            <InfoCard
              icon="groups"
              title="المتطوعون"
              value={`${opp.joinedVolunteers ?? 0} / ${opp.requiredVolunteers ?? '—'}`}
            />
            <InfoCard icon="flag" title="الحالة" value={status.label} />
          </div>

          {/* Description */}
          {opp.description && (
            <div className="mb-7">
              <h3
                className="font-bold text-on-surface text-lg mb-3"
                style={{ fontFamily: 'Cairo' }}
              >
                وصف الفرصة
              </h3>
              <div className="bg-surface-container-low rounded-2xl p-5 border border-outline-variant/10">
                <p className="text-on-surface-variant leading-8">{opp.description}</p>
              </div>
            </div>
          )}

          {/* Gallery */}
          {opp.galleryImageUrls?.length > 0 && (
            <div className="mb-7">
              <h3
                className="font-bold text-on-surface text-lg mb-3"
                style={{ fontFamily: 'Cairo' }}
              >
                صور إضافية
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {opp.galleryImageUrls.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    onError={(e) => {
                      e.target.src = FALLBACK_IMG;
                    }}
                    alt=""
                    className="h-24 w-full object-cover rounded-xl border border-outline-variant/20 hover:scale-105 transition-transform duration-300 shadow-sm"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Action button */}
          {isApplied ? (
            <button
              onClick={onCancel}
              disabled={actionLoading}
              className="w-full bg-red-50 text-red-700 border border-red-200 py-4 rounded-2xl font-bold text-lg hover:bg-red-100 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-3 disabled:opacity-60"
            >
              {actionLoading ? (
                <div className="w-5 h-5 border-2 border-red-300 border-t-red-700 rounded-full animate-spin" />
              ) : (
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  cancel
                </span>
              )}
              {actionLoading ? 'جاري الإلغاء...' : 'إلغاء التسجيل'}
            </button>
          ) : (
            <button
              onClick={onApply}
              disabled={actionLoading || !isOpen}
              className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary/90 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-3 shadow-xl disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {actionLoading ? (
                <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  volunteer_activism
                </span>
              )}
              {actionLoading ? 'جاري التسجيل...' : isOpen ? 'تطوع الآن' : 'الفرصة مغلقة'}
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ══════════════════════════════════════════════
   Shared sub-components
══════════════════════════════════════════════ */
const StatPill = ({ value, label, valueClass }) => (
  <div className="bg-surface border border-outline-variant/20 rounded-2xl p-4 text-center shadow-sm">
    <div className={`text-2xl font-bold mb-1 ${valueClass}`} style={{ fontFamily: 'Cairo' }}>
      {value}
    </div>
    <div className="text-xs text-on-surface-variant font-medium">{label}</div>
  </div>
);

const InfoRow = ({ icon, text }) => (
  <div className="flex items-center gap-2 text-on-surface-variant text-sm">
    <span className="material-symbols-outlined text-base text-secondary shrink-0">{icon}</span>
    <span className="line-clamp-1">{text}</span>
  </div>
);

const InfoCard = ({ icon, title, value }) => (
  <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/10">
    <div className="flex items-center gap-2 mb-2">
      <span className="material-symbols-outlined text-primary text-base">{icon}</span>
      <span className="text-xs font-semibold text-on-surface-variant">{title}</span>
    </div>
    <p className="font-bold text-on-surface text-sm">{value}</p>
  </div>
);

/* ══════════════════════════════════════════════
   Certificates Tab
══════════════════════════════════════════════ */
const CertificatesTab = ({ loading, certificates, recipientName }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-surface rounded-2xl border border-outline-variant/10 p-6 animate-pulse">
            <div className="h-5 bg-surface-container rounded-lg mb-3 w-3/4" />
            <div className="h-4 bg-surface-container rounded-lg mb-2 w-1/2" />
            <div className="h-10 bg-surface-container rounded-xl mt-4" />
          </div>
        ))}
      </div>
    );
  }

  if (certificates.length === 0) {
    return (
      <div className="bg-surface rounded-3xl border border-outline-variant/10 p-16 text-center shadow-sm">
        <div className="w-24 h-24 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-6">
          <span className="material-symbols-outlined text-primary text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            workspace_premium
          </span>
        </div>
        <h3 className="text-2xl font-bold text-on-surface mb-3" style={{ fontFamily: 'Cairo' }}>
          لا توجد شهادات بعد
        </h3>
        <p className="text-on-surface-variant">أكمل فرصة تطوعية لتحصل على شهادة تقدير.</p>
      </div>
    );
  }

  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 gap-6"
      initial="hidden"
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }}
    >
      {certificates.map((cert) => (
        <motion.div
          key={cert.id}
          variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35 } } }}
          className="bg-surface rounded-2xl border border-outline-variant/15 shadow-sm p-6 flex flex-col gap-4"
        >
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                workspace_premium
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-on-surface text-lg line-clamp-1" style={{ fontFamily: 'Cairo' }}>
                {cert.title || cert.opportunityTitle || 'شهادة تطوع'}
              </h3>
              {cert.issuedAt && (
                <p className="text-sm text-on-surface-variant mt-1">
                  {new Date(cert.issuedAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              )}
              {cert.hours && (
                <p className="text-sm text-primary font-bold mt-1">{cert.hours} ساعة تطوع</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => printCertificate(cert, recipientName)}
            className="w-full flex items-center justify-center gap-2 bg-primary text-white py-3 rounded-xl font-bold hover:bg-primary/90 active:scale-95 transition-all text-sm"
          >
            <span className="material-symbols-outlined text-base">picture_as_pdf</span>
            تحميل الشهادة (PDF)
          </button>
        </motion.div>
      ))}
    </motion.div>
  );
};

/* ══════════════════════════════════════════════
   Hours Tracker Tab
══════════════════════════════════════════════ */
const HoursTab = ({ loading, data }) => {
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-surface rounded-2xl border border-outline-variant/10 p-6 animate-pulse">
              <div className="h-8 bg-surface-container rounded-lg mb-2 w-1/2 mx-auto" />
              <div className="h-4 bg-surface-container rounded-lg w-3/4 mx-auto" />
            </div>
          ))}
        </div>
        <div className="bg-surface rounded-2xl border border-outline-variant/10 animate-pulse h-48" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-surface rounded-3xl border border-outline-variant/10 p-16 text-center shadow-sm">
        <div className="w-24 h-24 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-6">
          <span className="material-symbols-outlined text-primary text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            schedule
          </span>
        </div>
        <h3 className="text-2xl font-bold text-on-surface mb-3" style={{ fontFamily: 'Cairo' }}>
          لا توجد ساعات مسجّلة بعد
        </h3>
        <p className="text-on-surface-variant">شارك في فرص تطوعية لتراكم ساعاتك.</p>
      </div>
    );
  }

  const totalHours = data.totalHours ?? 0;
  const completedOps = data.completedOpportunities ?? 0;
  const log = Array.isArray(data.log) ? data.log : [];

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-primary text-white rounded-2xl p-6 text-center shadow-lg shadow-primary/20">
          <div className="text-4xl font-bold mb-1" style={{ fontFamily: 'Cairo' }}>{totalHours}</div>
          <div className="text-white/80 text-sm">إجمالي الساعات</div>
        </div>
        <StatPill value={completedOps} label="فرص مكتملة" valueClass="text-green-700" />
        <StatPill value={log.length} label="سجلات النشاط" valueClass="text-secondary" />
      </div>

      {/* Log table */}
      {log.length > 0 && (
        <div className="bg-surface rounded-2xl border border-outline-variant/15 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-outline-variant/20">
            <h3 className="font-bold text-on-surface" style={{ fontFamily: 'Cairo' }}>سجل النشاط التطوعي</h3>
          </div>
          <div className="divide-y divide-outline-variant/10">
            {log.map((entry, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4 hover:bg-surface-container-low transition-colors">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-primary text-base" style={{ fontVariationSettings: "'FILL' 1" }}>schedule</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-on-surface text-sm line-clamp-1">{entry.opportunityTitle ?? 'نشاط تطوعي'}</p>
                  {entry.date && (
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {new Date(entry.date).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  )}
                </div>
                <span className="font-bold text-primary text-sm shrink-0">{entry.hours ?? 0} ساعة</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default Volunteer;
