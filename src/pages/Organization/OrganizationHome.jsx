import { useState, useEffect } from 'react';
import organizationService from '../../services/organization.service';
import notify from '../../utils/notify';
import { extractErrorMessage } from '../../api/client';

const OrganizationHome = () => {

  const [requestStatus, setRequestStatus] = useState(null);
  const [thanksMessage, setThanksMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  // '0' = Donation, '1' = Volunteer. Drives the label of the numeric input below.
  const [campaignType, setCampaignType] = useState('0');
  const isVolunteer = campaignType === '1';

  useEffect(() => {

    let active = true;

    (async () => {
      try {
        const requestsData = await organizationService.getMyRequests().catch(() => []);
        if (!active) return;

        if (requestsData && requestsData.length > 0) {
          setRequestStatus(requestsData[0]);
        }

        setThanksMessage(
          'بوابة المنظمات لتقديم طلبات الحملات الخيرية ومتابعة حالتها.'
        );

      } catch (error) {
        if (active) {
          console.error(error);
          notify.error('فشل تحميل البيانات');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => { active = false; };

  }, []);

  const handleApply = async (formData) => {
    try {
      setSubmitLoading(true);
      notify.loading('جاري تقديم طلب الحملة...', { id: 'apply' });

      await organizationService.applyCampaign(formData);

      notify.success('تم تقديم طلب الحملة بنجاح', { id: 'apply' });
      setIsModalOpen(false);

      // Refresh the latest request after submitting.
      const refreshed = await organizationService.getMyRequests().catch(() => []);
      if (refreshed && refreshed.length > 0) setRequestStatus(refreshed[0]);
    } catch (error) {
      console.error(error);
      // Surface the actual backend reason (e.g. "Description must be ≥ 20 chars")
      // instead of always showing the generic fallback.
      notify.error(
        extractErrorMessage(error, 'فشل تقديم الطلب'),
        { id: 'apply' }
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData();

    formData.append('RequestType', form.requestType.value);
    // CampaignType enum: 0 = Donation, 1 = Volunteer.
    formData.append('DesiredCampaignType', form.desiredCampaignType.value);
    formData.append('Title', form.title.value);
    formData.append('Description', form.description.value);
    // CaseDetails removed from the org form — Description is enough.
    formData.append('CaseDetails', '');
    // For donation requests this is the goal amount (currency).
    // For volunteer requests it's the count of volunteers needed — same column.
    formData.append('RequestedAmount', form.requestedAmount.value);
    // Urgency removed from the org form per design — backend defaults to Medium.
    formData.append('UrgencyLevel', 'Medium');
    formData.append('DocumentType', form.documentType.value);

    if (form.document.files[0]) {
      formData.append('Document', form.document.files[0]);
    }

    await handleApply(formData);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">

      {/* Hero */}
      <section className="mb-12">
        <div className="relative overflow-hidden rounded-3xl p-12 bg-primary text-on-primary shadow-xl">
          <div className="relative z-10 max-w-2xl">
            <h2 className="font-display-lg text-display-lg mb-4">
              بوابة المنظمات الخيرية
            </h2>
            <p className="font-body-lg text-body-lg opacity-90 mb-8">
              {thanksMessage}
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-surface text-primary px-8 py-4 rounded-full font-bold hover:scale-105 transition-transform flex items-center gap-2 shadow-lg"
            >
              <span className="material-symbols-outlined">add_circle</span>
              تقديم طلب حملة جديد
            </button>
          </div>
        </div>
      </section>

      {/* Request Status */}
      <section className="mb-12">
        <h3 className="font-headline-md text-headline-md text-on-surface mb-6 flex items-center gap-3">
          <span className="material-symbols-outlined text-primary text-4xl">
            pending_actions
          </span>
          حالة آخر طلب
        </h3>

        <div className="bg-surface/70 backdrop-blur-xl border border-outline-variant/30 rounded-3xl p-10 shadow-sm">
          <div className="flex justify-between items-center mb-10">
            <div>
              <span className="text-on-surface-variant">
                رقم الطلب:
                #{requestStatus?.id || '---'}
              </span>
              <h4 className="font-headline-sm text-headline-sm text-primary mt-1">
                {requestStatus?.title || 'لا توجد طلبات حملات بعد'}
              </h4>
            </div>
            <div className="bg-primary-container/20 text-primary px-4 py-2 rounded-full font-bold">
              {requestStatus?.status || 'لا يوجد'}
            </div>
          </div>
        </div>
      </section>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto pt-10 pb-10">
          <div className="bg-surface w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200 mt-20 md:mt-10">

            {/* Header */}
            <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface-container-lowest sticky top-0 z-10">
              <h3 className="font-headline-sm text-headline-sm text-primary flex items-center gap-2">
                <span className="material-symbols-outlined">campaign</span>
                تقديم طلب حملة جديد
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-on-surface-variant hover:text-error transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmitRequest}
              className="p-6 space-y-8 text-right max-h-[70vh] overflow-y-auto custom-scrollbar"
            >
              {/* Campaign Type — what kind of campaign the admin should spawn */}
              <div>
                <h4 className="font-bold text-body-lg text-primary mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined">campaign</span>
                  نوع الحملة المطلوبة
                </h4>
                <select
                  name="desiredCampaignType"
                  value={campaignType}
                  onChange={(e) => setCampaignType(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 outline-none focus:border-primary"
                >
                  <option value="0">حملة تبرعية</option>
                  <option value="1">حملة تطوعية</option>
                </select>
              </div>

              {/* Request Type — sub-category of the cause */}
              <div>
                <h4 className="font-bold text-body-lg text-primary mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined">category</span>
                  فئة الحملة
                </h4>
                <select
                  name="requestType"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 outline-none focus:border-primary"
                >
                  <option value="Medical">طبية</option>
                  <option value="Housing">سكنية</option>
                  <option value="Educational">تعليمية</option>
                  <option value="Food">غذائية</option>
                </select>
              </div>

              {/* Title */}
              <div>
                <input
                  name="title"
                  type="text"
                  required
                  placeholder="عنوان الحملة"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 outline-none focus:border-primary"
                />
              </div>

              {/* Description */}
              <div>
                <textarea
                  name="description"
                  required
                  rows="4"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 outline-none focus:border-primary resize-none"
                  placeholder="اشرح الحملة وأهدافها بالتفصيل (20 حرف على الأقل)"
                ></textarea>
              </div>

              {/* Amount / Volunteers — label switches with campaign type */}
              <div>
                <label className="block mb-2 font-bold text-primary">
                  {isVolunteer ? 'عدد المتطوعين المطلوبين' : 'المبلغ المستهدف (جنيه)'}
                </label>
                <input
                  name="requestedAmount"
                  required
                  type="number"
                  min={isVolunteer ? '1' : '0'}
                  step={isVolunteer ? '1' : 'any'}
                  placeholder={isVolunteer ? 'مثلاً: 25 متطوع' : 'مثلاً: 5000 جنيه'}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 outline-none focus:border-primary"
                />
              </div>

              {/* Document */}
              <div>
                <label className="block mb-4 font-bold text-primary">
                  رفع مستند داعم (اختياري في النموذج، مطلوب من النظام)
                </label>
                <input
                  name="document"
                  type="file"
                  required
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3"
                />
                <input
                  type="hidden"
                  name="documentType"
                  value="OrganizationProof"
                />
              </div>

              {/* Actions */}
              <div className="pt-6 border-t border-outline-variant flex gap-4 justify-end sticky bottom-0 bg-surface py-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-8 py-3 bg-surface-container-high text-on-surface-variant font-bold rounded-xl hover:bg-surface-container-highest transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="px-10 py-3 bg-primary text-on-primary font-bold rounded-xl shadow-lg hover:shadow-primary/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-70"
                >
                  {submitLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                      جاري الإرسال...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined">send</span>
                      إرسال الطلب
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationHome;
