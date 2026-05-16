import { useState } from 'react';
import campaignService from '../../services/campaign.service';
import volunteeringService from '../../services/volunteering.service';
import notify from '../../utils/notify';
import { extractErrorMessage } from '../../api/client';

const emptyForm = {
  title: '',
  type: 'donation',
  licenseNumber: '',
  description: '',
  coverImage: null,
};

const CreateOrganization = () => {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const update = (patch) => setForm((prev) => ({ ...prev, ...patch }));
  const resetForm = () => setForm(emptyForm);

  // Donation campaigns and volunteering opportunities are two separate entities
  // on the backend. Branch on the form's type so each kind lands in the right
  // table and shows up on the right user-facing page.
  const buildDonationPayload = () => {
    const fd = new FormData();
    fd.append('Title', form.title.trim());
    fd.append('Description', form.description.trim());
    fd.append('GoalAmount', '0');
    fd.append('Type', '0');
    fd.append('Category', '');
    fd.append('UrgencyLevel', 'Normal');
    fd.append('StartDate', new Date().toISOString());
    if (form.coverImage) fd.append('CoverImage', form.coverImage);
    return fd;
  };

  const buildOpportunityPayload = () => {
    const fd = new FormData();
    fd.append('Title', form.title.trim());
    fd.append('Description', form.description.trim());
    // The form has no input for these — sensible defaults until/unless the
    // design adds dedicated fields. Admin can edit them after creation.
    fd.append('Location', 'غير محدد');
    fd.append('StartDate', new Date().toISOString());
    fd.append('EndDate', new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString());
    fd.append('RequiredVolunteers', '10');
    if (form.coverImage) fd.append('CoverImage', form.coverImage);
    return fd;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      notify.error('يرجى إدخال اسم الحملة');
      return;
    }
    try {
      setSubmitting(true);
      if (form.type === 'volunteer') {
        await volunteeringService.create(buildOpportunityPayload());
        notify.success('تم نشر فرصة التطوع بنجاح');
      } else {
        await campaignService.create(buildDonationPayload());
        notify.success('تم نشر الحملة التبرعية بنجاح');
      }
      resetForm();
    } catch (error) {
      notify.error(extractErrorMessage(error, 'فشل النشر'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 p-12 max-w-5xl mx-auto">
      {/* Breadcrumbs */}
      <nav className="flex mb-8 gap-2 text-on-surface-variant font-body-md items-center">
        <a className="hover:text-primary transition-colors" href="#">الحملات</a>
        <span className="material-symbols-outlined text-[16px]">chevron_left</span>
        <span className="text-primary font-semibold">إنشاء حملة جديدة</span>
      </nav>

      {/* Form Card */}
      <section className="bg-surface-container-lowest rounded-[32px] p-10 shadow-sm border border-outline-variant relative overflow-hidden backdrop-blur-xl">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary"></div>
        <header className="mb-10">
          <h2 className="text-headline-md font-headline-md text-primary mb-2">إنشاء حملة جديدة</h2>
          <p className="text-on-surface-variant font-body-md opacity-80">يرجى إدخال تفاصيل الحملة لضمان عرضها بشكل صحيح للمتبرعين والمتطوعين.</p>
        </header>

        <form className="space-y-8" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <label className="block text-on-surface font-semibold font-body-md mr-1">اسم الحملة</label>
              <input
                value={form.title}
                onChange={(e) => update({ title: e.target.value })}
                className="w-full bg-surface-container-low border-b-2 border-outline-variant focus:border-primary focus:ring-0 px-6 py-4 rounded-t-2xl transition-all text-body-md"
                placeholder="مثلاً: كفالة يتيم"
                type="text"
              />
            </div>
            <div className="space-y-2 relative">
              <label className="block text-on-surface font-semibold font-body-md mr-1">نوع الحملة</label>
              <select
                value={form.type}
                onChange={(e) => update({ type: e.target.value })}
                className="w-full bg-surface-container-low border-b-2 border-outline-variant focus:border-primary focus:ring-0 px-6 py-4 rounded-t-2xl transition-all text-body-md appearance-none outline-none"
              >
                <option value="donation">حملة تبرعية</option>
                <option value="volunteer">حملة تطوعية</option>
              </select>
              <span className="material-symbols-outlined absolute left-4 top-[42px] pointer-events-none text-on-surface-variant">expand_more</span>
            </div>
            <div className="space-y-2">
              <label className="block text-on-surface font-semibold font-body-md mr-1">رقم الترخيص</label>
              <input
                value={form.licenseNumber}
                onChange={(e) => update({ licenseNumber: e.target.value })}
                className="w-full bg-surface-container-low border-b-2 border-outline-variant focus:border-primary focus:ring-0 px-6 py-4 rounded-t-2xl transition-all text-body-md"
                placeholder="000-000-000"
                type="text"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-on-surface font-semibold font-body-md mr-1">وصف الحملة</label>
            <textarea
              value={form.description}
              onChange={(e) => update({ description: e.target.value })}
              className="w-full bg-surface-container-low border-b-2 border-outline-variant focus:border-primary focus:ring-0 px-6 py-4 rounded-t-2xl transition-all text-body-md resize-none"
              placeholder="اكتب نبذة عن رؤية الحملة وأهدافها والنتائج المتوقعة..."
              rows="4"
            ></textarea>
          </div>

          <div className="space-y-4">
            <label className="block text-on-surface font-semibold font-body-md mr-1">صورة / خلفية الحملة</label>
            <div className="group relative border-2 border-dashed border-outline-variant hover:border-primary rounded-[24px] p-12 transition-all cursor-pointer bg-surface-container-low/30 hover:bg-surface-container-low flex flex-col items-center justify-center text-center shadow-inner overflow-hidden">
              <div className="w-16 h-16 bg-primary-fixed rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-sm">
                <span className="material-symbols-outlined text-primary text-[32px]">add_photo_alternate</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-on-surface mb-2">
                {form.coverImage ? form.coverImage.name : 'اسحب الصورة هنا أو اضغط للرفع'}
              </h3>
              <p className="text-on-surface-variant font-body-md max-w-sm opacity-70">
                يفضل استخدام صورة عالية الجودة لزيادة التفاعل مع الحملة (JPG, PNG).
              </p>
              <input
                onChange={(e) => update({ coverImage: e.target.files?.[0] ?? null })}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                type="file"
                accept="image/*"
              />
            </div>
          </div>

          <div className="pt-8 flex items-center justify-end gap-4">
            <button onClick={resetForm} className="px-8 py-3 rounded-full font-body-md text-on-surface hover:bg-surface-container-high transition-all" type="button">إلغاء</button>
            <button disabled={submitting} className="px-10 py-3 bg-gradient-to-r from-primary to-secondary text-on-primary rounded-full font-body-md font-semibold shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5 transition-all flex items-center gap-2 disabled:opacity-60" type="submit">
              <span className="material-symbols-outlined">campaign</span>
              {submitting ? 'جاري النشر...' : 'نشر الحملة'}
            </button>
          </div>
        </form>
      </section>

      {/* Decorative Visual Sidebar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
        <InfoCard icon="verified_user" title="حملة موثوقة" desc="يتم عرض رقم الترخيص للمتبرعين لزيادة الموثوقية." color="bg-tertiary-fixed text-on-tertiary-fixed" />
        <InfoCard icon="campaign" title="نشر سريع" desc="ستظهر الحملة فوراً في الصفحة الرئيسية فور الموافقة." color="bg-primary-fixed text-on-primary-fixed" />
        <InfoCard icon="monitoring" title="متابعة الأداء" desc="يمكنك متابعة التبرعات والتطوع لحظة بلحظة." color="bg-secondary-fixed text-on-secondary-fixed" />
      </div>
    </div>
  );
};

const InfoCard = ({ icon, title, desc, color }) => (
  <div className="bg-surface-bright p-6 rounded-[24px] border border-outline-variant/30 flex gap-4 items-start shadow-sm hover:shadow-md transition-shadow">
    <div className={`p-3 rounded-xl shadow-sm ${color}`}>
      <span className="material-symbols-outlined">{icon}</span>
    </div>
    <div>
      <h4 className="font-headline-sm text-sm font-bold text-on-surface mb-1">{title}</h4>
      <p className="text-xs text-on-surface-variant leading-relaxed opacity-80">{desc}</p>
    </div>
  </div>
);

export default CreateOrganization;
