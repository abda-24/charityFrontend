import { useEffect, useMemo, useState } from 'react';
import beneficiaryService from '../../services/beneficiary.service';
import notify from '../../utils/notify';
import { extractErrorMessage } from '../../api/client';

// Centralised status presentation so admin and beneficiary views stay in sync.
const STATUS_META = {
  Pending: { label: 'قيد المراجعة', badge: 'bg-primary/10 text-primary border-primary/20', dot: 'bg-primary' },
  UnderReview: { label: 'قيد التدقيق', badge: 'bg-secondary/10 text-secondary border-secondary/20', dot: 'bg-secondary' },
  Approved: { label: 'تمت الموافقة', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500' },
  Rejected: { label: 'تم الرفض', badge: 'bg-error/10 text-error border-error/20', dot: 'bg-error' },
  MoreInfoRequired: { label: 'بانتظار نواقص', badge: 'bg-amber-100 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
};
const statusOf = (s) => STATUS_META[s] || STATUS_META.Pending;

const BeneficiaryHistory = () => {

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('الكل');

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [acknowledging, setAcknowledging] = useState(false);

  const reloadRequests = async () => {
    const data = await beneficiaryService.getMyRequests();
    const list = data || [];
    setRequests(list);
    return list;
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await beneficiaryService.getMyRequests();
        if (active) setRequests(data || []);
      } catch (error) {
        if (active) {
          console.error(error);
          notify.error('فشل تحميل الطلبات');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const handleAcknowledge = async () => {
    if (!selectedRequest) return;
    try {
      setAcknowledging(true);
      await beneficiaryService.acknowledgeMoreInfo(selectedRequest.id);
      notify.success('تم تأكيد الإطلاع، جاري إعادة الطلب للمراجعة');
      const fresh = await reloadRequests();
      const updated = fresh.find((r) => r.id === selectedRequest.id) || null;
      setSelectedRequest(updated);
    } catch (error) {
      notify.error(extractErrorMessage(error, 'تعذّر تأكيد الإطلاع'));
    } finally {
      setAcknowledging(false);
    }
  };

  const filteredRequests = useMemo(() => {

    return requests.filter((req) => {

      const matchesSearch =
        req.title?.toLowerCase().includes(
          search.toLowerCase()
        ) ||
        req.id?.toString().includes(search);

      const matchesStatus =
        statusFilter === 'الكل' ||
        req.status === statusFilter;

      return matchesSearch && matchesStatus;

    });

  }, [requests, search, statusFilter]);

  const stats = useMemo(() => {

    return {
      total: requests.length,
      approved: requests.filter(
        r => r.status === 'Approved'
      ).length,
      pending: requests.filter(
        r => r.status === 'Pending'
      ).length,
    };

  }, [requests]);

  if (loading) {

    return (
      <div className="flex justify-center items-center min-h-[60vh]">

        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>

      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">

      {/* Header */}
      <div className="mb-10">

        <h2 className="font-display-lg text-display-lg text-primary mb-2">
          سجل طلبات المستفيدين
        </h2>

        <p className="font-body-lg text-on-surface-variant max-w-2xl">
          تتبع جميع طلبات الدعم الخاصة بك، واطلع على حالتها الحالية والقرارات الصادرة بشأنها في مكان واحد.
        </p>

      </div>

      {/* Stats */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-12">

        <StatsCard
          icon="article"
          title="العدد الإجمالي"
          value={stats.total}
          desc="إجمالي الطلبات المقدمة"
          color="bg-primary/10 text-primary"
        />

        <StatsCard
          icon="verified"
          title="تمت الموافقة"
          value={stats.approved}
          desc="طلبات تم صرف الدعم لها"
          color="bg-tertiary-container/20 text-tertiary"
        />

        <StatsCard
          icon="pending_actions"
          title="تحت المراجعة"
          value={stats.pending}
          desc="طلبات في انتظار القرار"
          color="bg-secondary-container/30 text-secondary"
        />

      </section>

      {/* Filters */}
      <section className="mb-8">

        <div className="bg-surface p-6 rounded-xl border border-outline-variant/30 flex flex-col md:flex-row gap-4 items-end shadow-sm">

          {/* Search */}
          <div className="flex-1 w-full space-y-2">

            <label className="font-label-caps text-label-caps text-on-surface-variant px-1">
              البحث
            </label>

            <div className="relative">

              <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-outline">
                search
              </span>

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pr-12 pl-4 py-3 bg-surface-container-low border border-outline-variant/50 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                placeholder="ابحث بالعنوان أو رقم الطلب"
                type="text"
              />

            </div>

          </div>

          {/* Status */}
          <div className="w-full md:w-48 space-y-2">

            <label className="font-label-caps text-label-caps text-on-surface-variant px-1">
              حالة الطلب
            </label>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/50 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            >

              <option>
                الكل
              </option>

              <option>
                Pending
              </option>

              <option>
                Approved
              </option>

              <option>
                Rejected
              </option>

            </select>

          </div>

        </div>

      </section>

      {/* Table */}
      <section>

        <div className="bg-surface rounded-2xl border border-outline-variant/30 shadow-sm overflow-hidden">

          <div className="overflow-x-auto">

            <table className="w-full text-right border-collapse">

              <thead>

                <tr className="bg-surface-container-high/50 border-b border-outline-variant/30">

                  <th className="px-8 py-5 font-headline-sm text-sm font-bold text-primary">
                    رقم الطلب
                  </th>

                  <th className="px-8 py-5 font-headline-sm text-sm font-bold text-primary">
                    تاريخ التقديم
                  </th>

                  <th className="px-8 py-5 font-headline-sm text-sm font-bold text-primary">
                    العنوان
                  </th>

                  <th className="px-8 py-5 font-headline-sm text-sm font-bold text-primary">
                    المبلغ
                  </th>

                  <th className="px-8 py-5 font-headline-sm text-sm font-bold text-primary">
                    الحالة
                  </th>

                  <th className="px-8 py-5 font-headline-sm text-sm font-bold text-primary">
                    التفاصيل
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-outline-variant/20">

                {filteredRequests.map((req) => (

                  <TableRow
                    key={req.id}
                    request={req}
                    onView={() => setSelectedRequest(req)}
                  />

                ))}

              </tbody>

            </table>

          </div>

        </div>

      </section>

      {/* Details Modal */}
      {selectedRequest && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">

          <div className="bg-surface w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[88vh] flex flex-col">

            {/* Header */}
            <div className="px-5 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-lowest shrink-0">

              <h3 className="text-lg font-bold text-primary">
                تفاصيل الطلب
              </h3>

              <button
                onClick={() => setSelectedRequest(null)}
                className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center"
              >

                <span className="material-symbols-outlined text-[20px]">
                  close
                </span>

              </button>

            </div>

            {/* Content */}
            <div className="p-5 space-y-3 overflow-y-auto">

              <InfoRow
                label="عنوان الطلب"
                value={selectedRequest.title}
              />

              <InfoRow
                label="الوصف"
                value={selectedRequest.description}
              />

              <InfoRow
                label="تفاصيل الحالة"
                value={selectedRequest.caseDetails}
              />

              <InfoRow
                label="المبلغ المطلوب"
                value={`${selectedRequest.requestedAmount || 0} جنيه`}
              />

              <InfoRow
                label="درجة الاستعجال"
                value={selectedRequest.urgencyLevel}
              />

              {/* Status — styled badge instead of plain text */}
              <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/10">
                <div className="text-xs text-on-surface-variant mb-1.5">حالة الطلب</div>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${statusOf(selectedRequest.status).dot}`} />
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${statusOf(selectedRequest.status).badge}`}>
                    {statusOf(selectedRequest.status).label}
                  </span>
                </div>
              </div>

              {/* Decision notes — only the relevant one is rendered */}
              {selectedRequest.status === 'Approved' && (
                <div className="rounded-xl p-3 border bg-emerald-50 border-emerald-200">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="material-symbols-outlined text-emerald-600 text-[18px]">check_circle</span>
                    <span className="font-bold text-emerald-800 text-sm">تمت الموافقة على طلبك</span>
                  </div>
                  <p className="text-xs text-emerald-900/80 leading-relaxed">
                    سيتم التواصل معك خلال الأيام القادمة بشأن صرف الدعم.
                  </p>
                </div>
              )}

              {selectedRequest.status === 'Rejected' && (
                <div className="rounded-xl p-3 border bg-error/5 border-error/20">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="material-symbols-outlined text-error text-[18px]">block</span>
                    <span className="font-bold text-error text-sm">تم رفض الطلب</span>
                  </div>
                  <p className="text-xs text-on-surface leading-relaxed whitespace-pre-line">
                    {selectedRequest.rejectionReason || 'لم يتم تحديد سبب.'}
                  </p>
                </div>
              )}

              {selectedRequest.status === 'MoreInfoRequired' && (
                <div className="rounded-xl p-3 border bg-amber-50 border-amber-200">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="material-symbols-outlined text-amber-600 text-[18px]">edit_note</span>
                    <span className="font-bold text-amber-800 text-sm">الإدارة طلبت معلومات إضافية</span>
                  </div>
                  <p className="text-xs text-amber-900/90 leading-relaxed whitespace-pre-line mb-3">
                    {selectedRequest.rejectionReason || 'لم يتم تحديد التفاصيل.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleAcknowledge}
                    disabled={acknowledging}
                    className="w-full px-4 py-2 bg-amber-600 text-white rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-amber-700 transition-colors shadow-sm disabled:opacity-60"
                  >
                    {acknowledging ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        جاري التأكيد...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[18px]">task_alt</span>
                        تم الإطلاع — أعد الطلب للمراجعة
                      </>
                    )}
                  </button>
                </div>
              )}

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

const StatsCard = ({
  icon,
  title,
  value,
  desc,
  color
}) => (

  <div className="bg-surface/80 backdrop-blur-xl p-8 rounded-xl shadow-sm border border-outline-variant/10 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">

    <div className="flex justify-between items-start mb-4">

      <div className={`p-3 rounded-lg ${color.split(' ')[0]}`}>

        <span className={`material-symbols-outlined text-3xl ${color.split(' ')[1]}`}>
          {icon}
        </span>

      </div>

      <span className="text-label-caps font-label-caps text-on-surface-variant">
        {title}
      </span>

    </div>

    <div className={`font-display-xl text-display-xl ${color.split(' ')[1]}`}>
      {value}
    </div>

    <p className="font-body-md text-on-surface-variant mt-2">
      {desc}
    </p>

  </div>
);

const TableRow = ({
  request,
  onView
}) => {

  const meta = statusOf(request.status);

  return (
    <tr className="hover:bg-surface-container-low transition-colors">

      <td className="px-8 py-6">
        #{request.id}
      </td>

      <td className="px-8 py-6">

        {request.createdAt
          ? new Date(
              request.createdAt
            ).toLocaleDateString('ar-EG')
          : '--'}

      </td>

      <td className="px-8 py-6">
        {request.title}
      </td>

      <td className="px-8 py-6">
        {request.requestedAmount || 0} جنيه
      </td>

      <td className="px-8 py-6">

        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${meta.badge}`}>

          {meta.label}

        </span>

      </td>

      <td className="px-8 py-6">

        <button
          onClick={onView}
          className="px-4 py-2 text-primary font-bold hover:bg-primary/5 rounded-lg transition-all text-sm border border-primary/20"
        >

          التفاصيل

        </button>

      </td>

    </tr>
  );
};

const InfoRow = ({
  label,
  value
}) => (

  <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/10">

    <div className="text-xs text-on-surface-variant mb-1">
      {label}
    </div>

    <div className="font-bold text-on-surface text-sm leading-6">
      {value || '--'}
    </div>

  </div>
);

export default BeneficiaryHistory;