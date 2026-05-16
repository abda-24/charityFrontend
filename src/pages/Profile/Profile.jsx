import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import AvatarUpload from '../../components/AvatarUpload/AvatarUpload';
import ConfirmLeaveModal from '../../components/Modals/ConfirmLeaveModal';
import { useProfile } from '../../hooks/useProfile';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import {
  passwordStrength,
  validatePasswordForm,
  validateProfileForm,
} from '../../utils/profileValidation';
import notify from '../../utils/notify';
import { ROLE_LABELS_AR, normalizeRole } from '../../constants/roles';

/* ─────────────────────────────── small UI atoms ─────────────────────────── */

const Field = ({
  label,
  icon,
  hint,
  error,
  children,
  required,
}) => (
  <label className="block">
    <div className="flex items-center justify-between mb-1.5">
      <span className="text-sm font-bold text-on-surface">
        {label}
        {required && <span className="text-error mr-1">*</span>}
      </span>
      {hint && !error && (
        <span className="text-[11px] text-on-surface-variant/70">{hint}</span>
      )}
    </div>
    <div
      className={`
        flex items-center gap-2 bg-surface-container-lowest rounded-xl
        border-2 transition-colors duration-200
        focus-within:border-primary
        ${error ? 'border-error/60' : 'border-outline-variant/50 hover:border-outline-variant'}
      `}
    >
      {icon && (
        <span className="material-symbols-outlined text-primary text-xl pl-3.5 shrink-0">
          {icon}
        </span>
      )}
      <div className="flex-1">{children}</div>
    </div>
    {error && (
      <span className="mt-1.5 text-xs text-error flex items-center gap-1">
        <span className="material-symbols-outlined text-sm">error</span>
        {error}
      </span>
    )}
  </label>
);

const TextInput = (props) => (
  <input
    {...props}
    className={`w-full bg-transparent py-3 px-3 text-on-surface placeholder:text-on-surface-variant/50 outline-none ${
      props.className ?? ''
    }`}
  />
);

const SectionCard = ({ icon, title, subtitle, children, footer }) => (
  <motion.section
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    className="bg-surface rounded-3xl border border-outline-variant/30 shadow-sm overflow-hidden"
  >
    <header className="flex items-start gap-4 p-6 md:p-8 border-b border-outline-variant/20">
      <span className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
        <span className="material-symbols-outlined">{icon}</span>
      </span>
      <div className="flex-1 min-w-0">
        <h2
          className="text-lg md:text-xl font-bold text-on-surface mb-0.5"
          style={{ fontFamily: 'Cairo' }}
        >
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-on-surface-variant leading-relaxed">{subtitle}</p>
        )}
      </div>
    </header>

    <div className="p-6 md:p-8">{children}</div>

    {footer && (
      <footer className="px-6 md:px-8 py-4 bg-surface-container-lowest border-t border-outline-variant/20 flex items-center justify-end gap-3">
        {footer}
      </footer>
    )}
  </motion.section>
);

const PasswordStrengthMeter = ({ value }) => {
  const score = passwordStrength(value);
  const labels = ['ضعيفة جداً', 'ضعيفة', 'متوسطة', 'جيدة', 'قوية', 'قوية جداً'];
  const colors = [
    'bg-error',
    'bg-error',
    'bg-amber-500',
    'bg-yellow-500',
    'bg-emerald-500',
    'bg-emerald-600',
  ];
  return (
    <div className="mt-2">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              i < score ? colors[score] : 'bg-surface-container-high'
            }`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-[11px] text-on-surface-variant">
        قوة كلمة المرور:{' '}
        <span className="font-bold text-on-surface">{labels[score]}</span>
      </p>
    </div>
  );
};

/* ─────────────────────────────── role display ──────────────────────────── */

const STATUS_LABELS_AR = {
  active: 'نشط',
  inactive: 'غير نشط',
  pending: 'قيد المراجعة',
  blocked: 'محظور',
  suspended: 'موقوف',
};

const roleLabel = (raw) => ROLE_LABELS_AR[normalizeRole(raw)] ?? 'مستخدم';
const statusLabel = (raw) =>
  STATUS_LABELS_AR[String(raw ?? '').toLowerCase()] ?? raw ?? '';

/* ─────────────────────────────── page ──────────────────────────────────── */

const Profile = () => {
  const navigate = useNavigate();
  const {
    profile,
    draft,
    isDirty,
    loading,
    saving,
    setField,
    setAvatar,
    reset,
    save,
    changePassword,
  } = useProfile();

  const [formErrors, setFormErrors] = useState({});

  // Password section is independent — has its own dirty state.
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdErrors, setPwdErrors] = useState({});
  const [pwdSaving, setPwdSaving] = useState(false);
  const [showPwd, setShowPwd] = useState({ current: false, next: false, confirm: false });

  const { blocker } = useUnsavedChanges(isDirty);

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    const errors = validateProfileForm({
      fullName: draft.fullName,
      phoneNumber: draft.phoneNumber,
    });
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      notify.error('تحقّق من الحقول المُعلّمة بالأحمر.');
      return;
    }
    try {
      await save();
      notify.success('تم تحديث الملف الشخصي بنجاح.');
    } catch (err) {
      notify.error(err.message || 'تعذّر حفظ التعديلات.');
    }
  };

  const handleSubmitPassword = async (e) => {
    e.preventDefault();
    const errors = validatePasswordForm(pwd);
    setPwdErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setPwdSaving(true);
    try {
      await changePassword({
        currentPassword: pwd.currentPassword,
        newPassword: pwd.newPassword,
      });
      notify.success('تم تغيير كلمة المرور بنجاح.');
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwdErrors({});
    } catch (err) {
      notify.error(err.message || 'تعذّر تغيير كلمة المرور.');
    } finally {
      setPwdSaving(false);
    }
  };

  const headerName = useMemo(
    () => (draft.fullName?.trim() || profile.fullName || 'مستخدم'),
    [draft.fullName, profile.fullName],
  );

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-16 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-on-surface-variant">
          <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-sm">جارٍ تحميل بياناتك...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-12">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-3xl mb-8 bg-gradient-to-bl from-primary to-[#6750a4] text-white p-8 md:p-10 shadow-xl shadow-primary/20"
      >
        <div className="absolute -top-12 -left-12 w-64 h-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-72 h-72 rounded-full bg-white/5 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center gap-6">
          <div className="shrink-0">
            <AvatarUpload
              currentUrl={profile.profilePictureUrl}
              previewUrl={draft.avatarPreview}
              fullName={headerName}
              onPick={(file, url) => setAvatar(file, url)}
              onClear={() => setAvatar(null, null)}
              disabled={saving}
            />
          </div>

          <div className="flex-1 text-center md:text-right">
            <p className="text-white/70 text-sm mb-1">مرحباً بك في حسابك</p>
            <h1
              className="text-2xl md:text-3xl font-bold mb-3"
              style={{ fontFamily: 'Cairo' }}
            >
              {headerName}
            </h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/15 backdrop-blur-sm">
                <span className="material-symbols-outlined text-sm">badge</span>
                {roleLabel(profile.role)}
              </span>
              {profile.status && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-400/20 text-emerald-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
                  {statusLabel(profile.status)}
                </span>
              )}
              {profile.email && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-white/10 text-white/80" dir="ltr">
                  <span className="material-symbols-outlined text-sm">mail</span>
                  {profile.email}
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Profile form */}
      <form onSubmit={handleSubmitProfile} className="mb-8">
        <SectionCard
          icon="person"
          title="المعلومات الشخصية"
          subtitle="حدّث اسمك ورقم تواصلك. سيظهر الاسم في الشهادات والإيصالات."
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  reset();
                  setFormErrors({});
                }}
                disabled={!isDirty || saving}
                className="px-5 py-2.5 rounded-xl border border-outline-variant text-on-surface-variant font-bold text-sm hover:bg-surface-container-high transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                إلغاء التعديلات
              </button>
              <button
                type="submit"
                disabled={!isDirty || saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-on-primary font-bold text-sm shadow-lg shadow-primary/30 hover:bg-primary/90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
              >
                {saving ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    جارٍ الحفظ...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-base">save</span>
                    حفظ التغييرات
                  </>
                )}
              </button>
            </>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field
              label="الاسم الكامل"
              icon="badge"
              required
              error={formErrors.fullName}
            >
              <TextInput
                type="text"
                value={draft.fullName}
                onChange={(e) => setField('fullName', e.target.value)}
                placeholder="مثال: محمد أحمد إبراهيم"
                autoComplete="name"
                maxLength={60}
              />
            </Field>

            <Field
              label="رقم الموبايل"
              icon="call"
              hint="01XXXXXXXXX"
              error={formErrors.phoneNumber}
            >
              <TextInput
                type="tel"
                value={draft.phoneNumber}
                onChange={(e) => setField('phoneNumber', e.target.value)}
                placeholder="01012345678"
                dir="ltr"
                inputMode="tel"
                autoComplete="tel-national"
              />
            </Field>

            <Field label="البريد الإلكتروني" icon="mail">
              <TextInput
                type="email"
                value={profile.email}
                dir="ltr"
                disabled
                readOnly
                className="text-on-surface-variant cursor-not-allowed"
              />
            </Field>

            <Field label="نوع الحساب" icon="workspace_premium">
              <TextInput
                type="text"
                value={roleLabel(profile.role)}
                disabled
                readOnly
                className="text-on-surface-variant cursor-not-allowed"
              />
            </Field>
          </div>

          {/* Sticky save reminder */}
          {isDirty && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 flex items-start gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900"
            >
              <span className="material-symbols-outlined text-amber-600">info</span>
              <p className="text-sm leading-relaxed">
                لديك تغييرات لم تُحفظ بعد. اضغط <span className="font-bold">حفظ التغييرات</span> لتطبيقها.
              </p>
            </motion.div>
          )}
        </SectionCard>
      </form>

      {/* Password */}
      <form onSubmit={handleSubmitPassword}>
        <SectionCard
          icon="lock"
          title="الأمان وكلمة المرور"
          subtitle="ننصح بتحديث كلمة المرور بشكل دوري واستخدام كلمة قوية فريدة."
          footer={
            <button
              type="submit"
              disabled={pwdSaving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-on-primary font-bold text-sm shadow-lg shadow-primary/30 hover:bg-primary/90 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {pwdSaving ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  جارٍ التحديث...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-base">shield_lock</span>
                  تحديث كلمة المرور
                </>
              )}
            </button>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field
              label="كلمة المرور الحالية"
              icon="key"
              required
              error={pwdErrors.currentPassword}
            >
              <div className="flex items-center">
                <TextInput
                  type={showPwd.current ? 'text' : 'password'}
                  value={pwd.currentPassword}
                  onChange={(e) => setPwd((p) => ({ ...p, currentPassword: e.target.value }))}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => ({ ...s, current: !s.current }))}
                  className="px-3 text-on-surface-variant hover:text-primary transition-colors"
                  tabIndex={-1}
                  aria-label="إظهار أو إخفاء كلمة المرور"
                >
                  <span className="material-symbols-outlined text-base">
                    {showPwd.current ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </Field>

            <div className="hidden md:block" />

            <Field
              label="كلمة المرور الجديدة"
              icon="lock_reset"
              required
              hint="8 أحرف على الأقل، تحتوي أحرفاً وأرقاماً"
              error={pwdErrors.newPassword}
            >
              <div className="flex items-center">
                <TextInput
                  type={showPwd.next ? 'text' : 'password'}
                  value={pwd.newPassword}
                  onChange={(e) => setPwd((p) => ({ ...p, newPassword: e.target.value }))}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => ({ ...s, next: !s.next }))}
                  className="px-3 text-on-surface-variant hover:text-primary transition-colors"
                  tabIndex={-1}
                >
                  <span className="material-symbols-outlined text-base">
                    {showPwd.next ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </Field>

            <Field
              label="تأكيد كلمة المرور"
              icon="check_circle"
              required
              error={pwdErrors.confirmPassword}
            >
              <div className="flex items-center">
                <TextInput
                  type={showPwd.confirm ? 'text' : 'password'}
                  value={pwd.confirmPassword}
                  onChange={(e) => setPwd((p) => ({ ...p, confirmPassword: e.target.value }))}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => ({ ...s, confirm: !s.confirm }))}
                  className="px-3 text-on-surface-variant hover:text-primary transition-colors"
                  tabIndex={-1}
                >
                  <span className="material-symbols-outlined text-base">
                    {showPwd.confirm ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </Field>
          </div>

          {pwd.newPassword && (
            <div className="mt-6 max-w-md">
              <PasswordStrengthMeter value={pwd.newPassword} />
            </div>
          )}
        </SectionCard>
      </form>

      <ConfirmLeaveModal
        open={blocker?.state === 'blocked'}
        message="لديك تغييرات لم تُحفظ بعد في ملفك الشخصي. هل تريد المغادرة دون حفظها؟"
        onConfirm={() => blocker?.proceed?.()}
        onCancel={() => blocker?.reset?.()}
      />

      {/* Back link */}
      <div className="mt-8 text-center">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 text-sm text-on-surface-variant hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined text-base">arrow_forward</span>
          العودة للصفحة السابقة
        </button>
      </div>
    </div>
  );
};

export default Profile;
