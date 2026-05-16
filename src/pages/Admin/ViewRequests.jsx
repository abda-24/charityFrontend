import { useState, useEffect, useCallback } from 'react';
import adminService from '../../services/admin.service';
import notify from '../../utils/notify';
import { extractErrorMessage } from '../../api/client';

const categoryLabels = {
  Medical: 'طبية',
  Housing: 'سكنية',
  Educational: 'تعليمية',
  Food: 'غذائية',
};

const statusLabels = {
  Pending: 'قيد المراجعة',
  Approved: 'معتمد',
  Rejected: 'مرفوض',
  MoreInfoRequired: 'بانتظار نواقص',
  UnderReview: 'قيد التدقيق',
};

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';

// Modal for the reject / request-more-docs flows. Uses the same surface +
// outline-variant + primary palette as the rest of the page.
const ReasonModal = ({ open, kind, value, onChange, onCancel, onSubmit, submitting }) => {
  if (!open) return null;
  const meta = kind === 'reject'
    ? { title: 'رفض الطلب', icon: 'block', placeholder: 'اشرح للمستفيد سبب الرفض...', cta: 'تأكيد الرفض', ctaClass: 'bg-error text-on-error' }
    : { title: 'طلب نواقص', icon: 'edit_note', placeholder: 'اذكر المستندات أو البيانات الناقصة المطلوبة...', cta: 'إرسال الطلب', ctaClass: 'bg-primary text-on-primary' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-surface w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-outline-variant">
        <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface-container-lowest">
          <h3 className="font-headline-sm text-headline-sm text-primary flex items-center gap-2">
            <span className="material-symbols-outlined">{meta.icon}</span>
            {meta.title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="text-on-surface-variant hover:text-error transition-colors w-9 h-9 rounded-full hover:bg-surface-container flex items-center justify-center"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <form
          onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
          className="p-6 space-y-6 text-right"
        >
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={5}
            required
            placeholder={meta.placeholder}
            className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none"
            autoFocus
          />
          <div className="flex gap-3 justify-end pt-2 border-t border-outline-variant/50">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="px-6 py-3 bg-surface-container-high text-on-surface-variant font-bold rounded-xl hover:bg-surface-container-highest transition-colors disabled:opacity-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={submitting || !value.trim()}
              className={`px-8 py-3 font-bold rounded-xl shadow-md hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 ${meta.ctaClass}`}
            >
              {submitting && <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
              {meta.cta}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ViewRequests = () => {
  const [requests, setRequests] = useState([]);     // Beneficiary individuals
  const [orgRequests, setOrgRequests] = useState([]); // Organizations
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionModal, setActionModal] = useState({ kind: null, reason: '' });
  const closeActionModal = () => setActionModal({ kind: null, reason: '' });
  // Document preview popup — keeps the user on the page instead of navigating away.
  const [previewDoc, setPreviewDoc] = useState(null); // { src, label }
  const resolveDocUrl = (src) => {
    if (!src) return '';
    if (src.startsWith('http') || src.startsWith('data:') || src.startsWith('blob:')) return src;
    const base = import.meta.env.VITE_API_URL || '';
    return src.startsWith('/') ? `${base}${src}` : `${base}/${src}`;
  };

  // Fetches both pending queues — beneficiaries vs organizations — in one call.
  const fetchPair = async () => {
    const [bRes, oRes] = await Promise.all([
      adminService.getBeneficiaryRequests({ status: 'Pending', pageSize: 50, role: 'Beneficiary' }),
      adminService.getBeneficiaryRequests({ status: 'Pending', pageSize: 50, role: 'Organization' }),
    ]);
    const pickItems = (r) => r?.data?.items ?? r?.items ?? (Array.isArray(r) ? r : []);
    return { ben: pickItems(bRes), org: pickItems(oRes) };
  };

  const loadRequests = useCallback(async () => {
    const { ben, org } = await fetchPair();
    setRequests(ben);
    setOrgRequests(org);
    setSelected((prev) => prev ?? ben[0] ?? org[0] ?? null);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { ben, org } = await fetchPair();
        if (!active) return;
        setRequests(ben);
        setOrgRequests(org);
        setSelected((prev) => prev ?? ben[0] ?? org[0] ?? null);
      } catch (error) {
        if (active) notify.error(extractErrorMessage(error, 'فشل تحميل الطلبات'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const handleSelect = async (request) => {
    setSelected(request);
    try {
      const res = await adminService.beneficiaries.getById(request.id);
      const detail = res?.data ?? res;
      if (detail) setSelected(detail);
    } catch {
      /* keep the list-level data if the detail call fails */
    }
  };

  const runAction = async (fn, successMsg) => {
    if (!selected) return;
    try {
      setActionLoading(true);
      await fn();
      notify.success(successMsg);
      await loadRequests();
      setSelected(null);
    } catch (error) {
      notify.error(extractErrorMessage(error, 'تعذّر تنفيذ الإجراء'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = () =>
    runAction(() => adminService.beneficiaries.approve(selected.id), 'تم اعتماد الطلب بنجاح');

  const handleReject = () => setActionModal({ kind: 'reject', reason: '' });
  const handleRequestDocs = () => setActionModal({ kind: 'request-docs', reason: '' });

  const submitAction = async () => {
    const reason = actionModal.reason.trim();
    if (!reason) return;
    const fn = actionModal.kind === 'reject'
      ? () => adminService.beneficiaries.reject(selected.id, reason)
      : () => adminService.beneficiaries.requestDocuments(selected.id, { reason });
    const successMsg = actionModal.kind === 'reject' ? 'تم رفض الطلب' : 'تم إرسال طلب النواقص';
    closeActionModal();
    await runAction(fn, successMsg);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-[1400px] mx-auto p-8">
      <header className="mb-8">
        <h2 className="font-headline-md text-headline-md text-on-background mb-2">الطلبات المعلقة</h2>
        <p className="text-body-lg text-on-surface-variant">
          لديك {requests.length} طلب مستفيد و {orgRequests.length} طلب منظمة بانتظار المراجعة.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Two stacked queue panels — beneficiaries on top, organizations below */}
        <div className="lg:col-span-5 space-y-6">
          <PendingPanel
            title="طلبات المستفيدين المعلقة"
            badgeClass="bg-primary-container text-on-primary-fixed-variant"
            items={requests}
            emptyText="لا توجد طلبات مستفيدين حالياً"
            selectedId={selected?.id}
            onSelect={handleSelect}
          />
          <PendingPanel
            title="طلبات المنظمات المعلقة"
            badgeClass="bg-secondary-container/40 text-secondary"
            items={orgRequests}
            emptyText="لا توجد طلبات منظمات حالياً"
            selectedId={selected?.id}
            onSelect={handleSelect}
          />
        </div>

        {/* Detailed View Area */}
        <section className="lg:col-span-7 space-y-8">
          <div className="bg-surface/80 backdrop-blur-xl rounded-3xl shadow-lg border border-outline-variant overflow-hidden">
            {/* Detail Header */}
            <div className="p-8 bg-gradient-to-l from-primary/10 to-transparent border-b border-outline-variant flex justify-between items-start">
              <div className="flex gap-6 items-center">
                <div className="w-20 h-20 rounded-2xl object-cover shadow-md border-2 border-white bg-secondary-container flex items-center justify-center text-2xl font-bold text-primary">
                  {(selected?.beneficiaryName || 'م').charAt(0)}
                </div>
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-on-background">{selected?.beneficiaryName || 'لا يوجد طلب محدد'}</h3>
                  <p className="text-body-md text-on-surface-variant opacity-80">{categoryLabels[selected?.requestType] || selected?.requestType || '—'} • {statusLabels[selected?.status] || selected?.status || '—'}</p>
                  <div className="flex gap-2 mt-3">
                    {selected?.isVerified && (
                      <span className="flex items-center gap-1 text-xs font-bold text-primary bg-primary-fixed px-3 py-1 rounded-md shadow-sm">
                        <span className="material-symbols-outlined text-sm">verified</span> هوية محققة
                      </span>
                    )}
                    {(selected?.urgencyLevel === 'High' || selected?.urgencyLevel === 'Emergency') && (
                      <span className="flex items-center gap-1 text-xs font-bold text-error bg-error-container/20 px-3 py-1 rounded-md shadow-sm animate-pulse">
                        <span className="material-symbols-outlined text-sm">priority_high</span> طلب عاجل
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-left">
                <p className="text-label-caps text-on-surface-variant mb-1 opacity-70">تاريخ تقديم الطلب</p>
                <p className="font-bold text-body-md text-on-surface">{formatDate(selected?.createdAt)}</p>
              </div>
            </div>

            {/* Personal Data & Reason */}
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
              <div>
                <h4 className="font-bold text-body-lg text-primary mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined">description</span> سبب الطلب
                </h4>
                <div className="bg-surface-container-low/50 p-6 rounded-2xl border border-outline-variant/10">
                  <p className="text-body-md text-on-surface leading-relaxed italic">
                    {selected?.description || 'لا يوجد وصف.'}
                  </p>
                </div>
              </div>
              <div className="space-y-6">
                <h4 className="font-bold text-body-lg text-primary mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined">info</span> بيانات إضافية
                </h4>
                <div className="grid grid-cols-2 gap-6">
                  <DataItem label="عنوان الطلب" value={selected?.title || '—'} />
                  <DataItem
                    label={selected?.desiredCampaignType === 1 ? 'عدد المتطوعين' : 'المبلغ المطلوب'}
                    value={selected
                      ? selected.desiredCampaignType === 1
                        ? `${Number(selected.requestedAmount || 0)} متطوع`
                        : `${Number(selected.requestedAmount || 0).toLocaleString('ar-EG')} ج.م`
                      : '—'}
                    color={selected?.desiredCampaignType === 1 ? 'text-secondary' : 'text-error'}
                  />
                  <DataItem
                    label="نوع الحملة المطلوبة"
                    value={selected?.desiredCampaignType === 1 ? 'حملة تطوعية' : selected?.desiredCampaignType === 0 ? 'حملة تبرعية' : '—'}
                    color={selected?.desiredCampaignType === 1 ? 'text-secondary' : 'text-primary'}
                  />
                </div>
              </div>
            </div>

            {/* Documents Section */}
            <div className="px-8 pb-8">
              <h4 className="font-bold text-body-lg text-primary mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined">attachment</span> المستندات المرفقة
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(selected?.documents?.length ? selected.documents : []).map((doc) => {
                  const src = resolveDocUrl(doc.fileUrl);
                  return (
                    <DocThumb
                      key={doc.id}
                      label={doc.documentType || 'مستند'}
                      src={src}
                      onClick={() => setPreviewDoc({ src, label: doc.documentType || 'مستند' })}
                    />
                  );
                })}
                {!selected?.documents?.length && (
                  <p className="text-on-surface-variant text-sm opacity-70 col-span-3">لا توجد مستندات مرفقة.</p>
                )}
              </div>
            </div>

            {/* Actions Footer */}
            <div className="p-8 bg-surface-container-high/50 flex flex-col sm:flex-row gap-4 justify-between items-center border-t border-outline-variant">
              <div className="flex gap-3">
                <button
                  onClick={handleReject}
                  disabled={!selected || actionLoading}
                  className="px-8 py-3 bg-error text-on-error rounded-2xl font-bold flex items-center gap-2 hover:opacity-90 transition-all shadow-md disabled:opacity-50"
                >
                  <span className="material-symbols-outlined">block</span> رفض الطلب
                </button>
                <button
                  onClick={handleRequestDocs}
                  disabled={!selected || actionLoading}
                  className="px-8 py-3 bg-surface-container-lowest text-on-surface-variant border border-outline-variant rounded-2xl font-bold flex items-center gap-2 hover:bg-surface-container-high transition-all disabled:opacity-50"
                >
                  <span className="material-symbols-outlined">edit</span> طلب نواقص
                </button>
              </div>
              <button
                onClick={handleApprove}
                disabled={!selected || actionLoading}
                className="w-full sm:w-auto px-12 py-4 bg-gradient-to-l from-emerald-600 to-blue-600 text-white rounded-2xl font-bold text-body-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition-all shadow-xl shadow-emerald-600/20 disabled:opacity-50"
              >
                <span className="material-symbols-outlined">check_circle</span> اعتماد الطلب النهائي
              </button>
            </div>
          </div>

          {/* Timeline / Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
            <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant shadow-sm">
              <h5 className="font-bold text-body-md mb-4 flex items-center gap-2 text-on-surface-variant">
                <span className="material-symbols-outlined text-sm">history</span> حالة الطلب
              </h5>
              <div className="space-y-4 opacity-80">
                <HistoryItem label={selected?.title || 'الطلب الحالي'} status={statusLabels[selected?.status] || selected?.status || '—'} color="bg-emerald-100 text-emerald-800" />
                {selected?.rejectionReason && (
                  <HistoryItem label="سبب الرفض / النواقص" status={selected.rejectionReason} color="bg-error-container/40 text-on-error-container" />
                )}
              </div>
            </div>
            <div className="p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant shadow-sm">
              <h5 className="font-bold text-body-md mb-4 flex items-center gap-2 text-on-surface-variant">
                <span className="material-symbols-outlined text-sm">psychology</span> ملاحظات المدقق
              </h5>
              <p className="text-sm text-on-surface-variant italic leading-relaxed opacity-90">
                {selected?.aiAnalysisResult || 'لم يتم إجراء تحليل آلي لهذه الحالة بعد.'}
              </p>
            </div>
          </div>
        </section>
      </div>

      <ReasonModal
        open={actionModal.kind !== null}
        kind={actionModal.kind}
        value={actionModal.reason}
        onChange={(v) => setActionModal((s) => ({ ...s, reason: v }))}
        onCancel={closeActionModal}
        onSubmit={submitAction}
        submitting={actionLoading}
      />

      {/* Document preview popup */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/70 backdrop-blur-sm"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="bg-surface rounded-2xl shadow-2xl overflow-hidden max-w-4xl w-full max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-lowest shrink-0">
              <h3 className="text-base font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">attachment</span>
                {previewDoc.label}
              </h3>
              <div className="flex items-center gap-2">
                <a
                  href={previewDoc.src}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant"
                  title="فتح في تبويب جديد"
                >
                  <span className="material-symbols-outlined text-[20px]">open_in_new</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-surface-container-low/40 flex items-center justify-center p-4">
              <img
                src={previewDoc.src}
                alt={previewDoc.label}
                className="max-w-full max-h-full object-contain rounded-lg shadow"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// One queue card — same layout for beneficiaries and organizations.
const PendingPanel = ({ title, badgeClass, items, emptyText, selectedId, onSelect }) => (
  <section className="bg-surface-container-lowest rounded-3xl shadow-sm overflow-hidden border border-outline-variant">
    <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface-container-low/30">
      <h3 className="font-headline-sm text-headline-sm">{title}</h3>
      <span className={`px-4 py-1 rounded-full text-label-caps font-bold shadow-sm ${badgeClass}`}>
        {items.length} طلب
      </span>
    </div>
    <div className="overflow-y-auto max-h-[420px] custom-scrollbar">
      <table className="w-full text-right border-collapse">
        <thead className="bg-surface-container-low text-on-surface-variant font-label-caps text-sm sticky top-0 z-10 shadow-sm">
          <tr>
            <th className="px-6 py-4 font-bold">الاسم</th>
            <th className="px-6 py-4 font-bold">الفئة</th>
            <th className="px-6 py-4 font-bold">التاريخ</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/30">
          {items.length === 0 ? (
            <tr>
              <td colSpan={3} className="px-6 py-10 text-center text-on-surface-variant opacity-70">{emptyText}</td>
            </tr>
          ) : (
            items.map((req) => (
              <RequestItem
                key={req.id}
                name={req.beneficiaryName || 'غير محدد'}
                id={`#RE-${req.id}`}
                category={categoryLabels[req.requestType] || req.requestType}
                catColor={selectedId === req.id ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant' : 'bg-surface-variant text-on-surface-variant'}
                date={formatDate(req.createdAt)}
                active={selectedId === req.id}
                initial={(req.beneficiaryName || 'م').charAt(0)}
                onSelect={() => onSelect(req)}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  </section>
);

const RequestItem = ({ name, id, category, catColor, date, initial, active, onSelect }) => (
  <tr onClick={onSelect} className={`hover:bg-primary/5 cursor-pointer transition-colors ${active ? 'bg-primary/5 border-r-4 border-primary' : ''}`}>
    <td className="px-6 py-5">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-sm ${active ? 'bg-secondary-container text-primary' : 'bg-surface-container-high text-on-surface-variant'}`}>{initial}</div>
        <div>
          <p className="font-bold text-body-md text-on-surface">{name}</p>
          <p className="text-xs text-on-surface-variant opacity-60">ID: {id}</p>
        </div>
      </div>
    </td>
    <td className="px-6 py-5">
      <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm ${catColor}`}>{category}</span>
    </td>
    <td className="px-6 py-5 text-on-surface-variant text-sm opacity-80">{date}</td>
  </tr>
);

const DataItem = ({ label, value, color = "text-on-surface" }) => (
  <div>
    <p className="text-xs text-on-surface-variant uppercase font-bold tracking-wider opacity-60">{label}</p>
    <p className={`font-bold text-body-md ${color}`}>{value}</p>
  </div>
);

const DocThumb = ({ label, src, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="group relative overflow-hidden rounded-xl border border-outline-variant aspect-video cursor-pointer hover:border-primary transition-all shadow-sm block w-full"
  >
    <img className="w-full h-full object-cover" src={src} alt={label} />
    <div className="absolute inset-0 bg-primary/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
      <span className="material-symbols-outlined text-white text-3xl">zoom_in</span>
    </div>
    <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-2 text-white text-[10px] text-center font-bold uppercase tracking-widest">{label}</div>
  </button>
);

const HistoryItem = ({ label, status, color }) => (
  <div className="flex items-center justify-between">
    <span className="text-sm font-semibold text-on-surface">{label}</span>
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded shadow-sm ${color}`}>{status}</span>
  </div>
);

export default ViewRequests;
