import React, { useState, useEffect } from 'react';
import beneficiaryService from '../../services/beneficiary.service';
import notify from '../../utils/notify';

const BeneficiaryHome = () => {

  const [requestStatus, setRequestStatus] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [thanksMessage, setThanksMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {

    const fetchData = async () => {

      try {

        const [dashboardData, requestsData] = await Promise.all([
          beneficiaryService.getDashboard().catch(() => null),
          beneficiaryService.getMyRequests().catch(() => [])
        ]);

        setDashboard(dashboardData);

        if (requestsData && requestsData.length > 0) {
          setRequestStatus(requestsData[0]);
        }

        setThanksMessage(
          'منصة الخير تضمن لك وصول المساعدات بكل كرامة وخصوصية.'
        );

      } catch (error) {

        console.error(error);
        notify.error('فشل تحميل البيانات');

      } finally {

        setLoading(false);

      }
    };

    fetchData();

  }, []);

  const handleApply = async (formData) => {

    try {

      setSubmitLoading(true);

      notify.loading('جاري تقديم الطلب...', { id: 'apply' });

      await beneficiaryService.applySupport(formData);

      notify.success('تم تقديم الطلب بنجاح', { id: 'apply' });

      setIsModalOpen(false);

    } catch (error) {

      console.error(error);

      notify.error(
        error?.response?.data?.message || 'فشل تقديم الطلب',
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

    formData.append(
      'RequestType',
      form.requestType.value
    );

    formData.append(
      'Title',
      form.title.value
    );

    formData.append(
      'Description',
      form.description.value
    );

    formData.append(
      'CaseDetails',
      form.caseDetails.value
    );

    formData.append(
      'RequestedAmount',
      form.requestedAmount.value
    );

    formData.append(
      'UrgencyLevel',
      form.urgencyLevel.value
    );

    formData.append(
      'DocumentType',
      form.documentType.value
    );

    if (form.document.files[0]) {

      formData.append(
        'Document',
        form.document.files[0]
      );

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
              نحن هنا لنساندك
            </h2>

            <p className="font-body-lg text-body-lg opacity-90 mb-8">
              {thanksMessage}
            </p>

            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-surface text-primary px-8 py-4 rounded-full font-bold hover:scale-105 transition-transform flex items-center gap-2 shadow-lg"
            >

              <span className="material-symbols-outlined">
                add_circle
              </span>

              تقديم طلب جديد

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

          حالة طلبك الحالي

        </h3>

        <div className="bg-surface/70 backdrop-blur-xl border border-outline-variant/30 rounded-3xl p-10 shadow-sm">

          <div className="flex justify-between items-center mb-10">

            <div>

              <span className="text-on-surface-variant">
                رقم الطلب:
                #{requestStatus?.id || '---'}
              </span>

              <h4 className="font-headline-sm text-headline-sm text-primary mt-1">
                {requestStatus?.title || 'لا يوجد طلبات'}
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

                <span className="material-symbols-outlined">
                  note_add
                </span>

                تقديم طلب مساعدة جديد

              </h3>

              <button
                onClick={() => setIsModalOpen(false)}
                className="text-on-surface-variant hover:text-error transition-colors"
              >

                <span className="material-symbols-outlined">
                  close
                </span>

              </button>

            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmitRequest}
              className="p-6 space-y-8 text-right max-h-[70vh] overflow-y-auto custom-scrollbar"
            >

              {/* Request Type */}
              <div>

                <h4 className="font-bold text-body-lg text-primary mb-4 flex items-center gap-2">

                  <span className="material-symbols-outlined">
                    category
                  </span>

                  فئة الطلب

                </h4>

                <select
                  name="requestType"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 outline-none focus:border-primary"
                >

                  <option value="Medical">
                    طبية
                  </option>

                  <option value="Housing">
                    سكنية
                  </option>

                  <option value="Educational">
                    تعليمية
                  </option>

                  <option value="Food">
                    غذائية
                  </option>

                </select>

              </div>

              {/* Title */}
              <div>

                <input
                  name="title"
                  type="text"
                  required
                  placeholder="عنوان الطلب"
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
                  placeholder="اشرح حالتك بالتفصيل"
                ></textarea>

              </div>

              {/* Case Details */}
              <div>

                <textarea
                  name="caseDetails"
                  required
                  rows="4"
                  placeholder="تفاصيل الحالة"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 outline-none focus:border-primary resize-none"
                />

              </div>

              {/* Amount */}
              <div>

                <input
                  name="requestedAmount"
                  required
                  type="number"
                  min="0"
                  placeholder="المبلغ المطلوب"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 outline-none focus:border-primary"
                />

              </div>

              {/* Urgency */}
              <div>

                <select
                  name="urgencyLevel"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 outline-none focus:border-primary"
                >

                  <option value="Low">
                    منخفض
                  </option>

                  <option value="Medium">
                    متوسط
                  </option>

                  <option value="High">
                    عالي
                  </option>

                </select>

              </div>

              {/* Document */}
              <div>

                <label className="block mb-4 font-bold text-primary">
                  رفع المستند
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
                  value="NationalId"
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
                      <span className="material-symbols-outlined">
                        send
                      </span>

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

export default BeneficiaryHome;