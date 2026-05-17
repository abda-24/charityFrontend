import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGoogleLogin } from '@react-oauth/google';
import { useTranslation } from 'react-i18next';
import notify from '../../utils/notify';
import { useAuth } from '../../hooks/useAuth';
import authService from '../../services/auth.service';
import { homeForRole, normalizeRole, ROLE_TO_NUMERIC, ROLES } from '../../constants/roles';
import { STORAGE_KEYS } from '../../constants/storage';
import { extractErrorMessage } from '../../api/client';

/* ══════════════════════════════════════════════════════
   Animation presets
══════════════════════════════════════════════════════ */
const pageVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.4, 0, 0.2, 1] } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.22 } },
};

/* ══════════════════════════════════════════════════════
   Shared UI helpers
══════════════════════════════════════════════════════ */
const inputBase =
  'w-full bg-white border border-outline-variant/60 rounded-xl py-3.5 text-on-surface placeholder:text-outline text-sm outline-none transition-all duration-200 focus:border-primary focus:ring-2 focus:ring-primary/20';

const InputField = ({ label, icon, error, type = 'text', className = '', inputRef, ...rest }) => (
  <div>
    {label && (
      <label className="block text-sm font-semibold text-on-surface mb-1.5">{label}</label>
    )}
    <div className="relative">
      {icon && (
        <span className="material-symbols-outlined absolute end-3.5 top-1/2 -translate-y-1/2 text-outline text-xl pointer-events-none select-none">
          {icon}
        </span>
      )}
      <input
        ref={inputRef}
        type={type}
        className={`${inputBase} ${icon ? 'pe-11' : 'px-4'} ps-4 ${error ? 'border-error focus:border-error focus:ring-error/20' : ''} ${className}`}
        {...rest}
      />
    </div>
    {error && (
      <p className="flex items-center gap-1 text-xs text-error mt-1.5">
        <span className="material-symbols-outlined text-sm leading-none">error</span>
        {error}
      </p>
    )}
  </div>
);

const PasswordField = ({ label, error, value, onChange, show, onToggle, ...rest }) => (
  <div>
    {label && (
      <label className="block text-sm font-semibold text-on-surface mb-1.5">{label}</label>
    )}
    <div className="relative">
      <span className="material-symbols-outlined absolute end-3.5 top-1/2 -translate-y-1/2 text-outline text-xl pointer-events-none select-none">
        lock
      </span>
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        dir="ltr"
        className={`${inputBase} pe-11 ps-12 ${error ? 'border-error focus:border-error focus:ring-error/20' : ''}`}
        {...rest}
      />
      <button
        type="button"
        onClick={onToggle}
        tabIndex={-1}
        className="absolute start-3 top-1/2 -translate-y-1/2 text-outline hover:text-primary transition-colors"
      >
        <span className="material-symbols-outlined text-xl leading-none select-none">
          {show ? 'visibility_off' : 'visibility'}
        </span>
      </button>
    </div>
    {error && (
      <p className="flex items-center gap-1 text-xs text-error mt-1.5">
        <span className="material-symbols-outlined text-sm leading-none">error</span>
        {error}
      </p>
    )}
  </div>
);

const SubmitBtn = ({ loading, label, loadingLabel }) => (
  <button
    type="submit"
    disabled={loading}
    className="w-full bg-primary text-white font-bold text-base py-3.5 rounded-xl shadow-lg shadow-primary/25 hover:bg-primary/90 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
  >
    {loading ? (
      <>
        <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
        {loadingLabel}
      </>
    ) : (
      label
    )}
  </button>
);

const Divider = ({ text }) => (
  <div className="relative flex items-center my-2">
    <div className="flex-grow border-t border-outline-variant/40" />
    <span className="flex-shrink-0 mx-4 text-outline text-sm">{text}</span>
    <div className="flex-grow border-t border-outline-variant/40" />
  </div>
);

/* ══════════════════════════════════════════════════════
   Brand / decorative left panel
══════════════════════════════════════════════════════ */
const BrandPanel = () => {
  const { t } = useTranslation();
  const stats = [
    { v: t('login.brand.stat1v'), l: t('login.brand.stat1l') },
    { v: t('login.brand.stat2v'), l: t('login.brand.stat2l') },
    { v: t('login.brand.stat3v'), l: t('login.brand.stat3l') },
  ];
  return (
    <div className="relative w-full h-full bg-gradient-to-br from-[#3d2b7a] via-primary to-[#5a42a0] overflow-hidden flex flex-col justify-between p-12">
      <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-white/8 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full bg-[#cfbcff]/15 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-40 h-40 rounded-full bg-white/5 blur-2xl pointer-events-none" />

      <div className="relative z-10 flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
          <span
            className="material-symbols-outlined text-white text-2xl"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            volunteer_activism
          </span>
        </div>
        <span className="text-white text-xl font-bold" style={{ fontFamily: 'Cairo' }}>
          {t('brand.fullName')}
        </span>
      </div>

      <div className="relative z-10">
        <h1
          className="text-5xl font-bold text-white mb-4 leading-[1.15]"
          style={{ fontFamily: 'Cairo' }}
        >
          {t('login.brand.headline1')}
          <span className="block text-[#cfbcff]">{t('login.brand.headline2')}</span>
        </h1>
        <p className="text-white/70 text-lg leading-relaxed max-w-xs mb-10">
          {t('login.brand.sub')}
        </p>

        <div className="grid grid-cols-3 gap-6">
          {stats.map(({ v, l }) => (
            <div key={l} className="text-center">
              <div
                className="text-3xl font-bold text-white mb-0.5"
                style={{ fontFamily: 'Cairo' }}
              >
                {v}
              </div>
              <div className="text-white/55 text-sm">{l}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-6">
        <p className="text-white/90 text-sm leading-relaxed italic mb-4">
          "{t('login.brand.quote')}"
        </p>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/25 flex items-center justify-center shrink-0">
            <span
              className="material-symbols-outlined text-white text-base"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              person
            </span>
          </div>
          <div>
            <div className="text-white text-sm font-bold">{t('login.brand.quoteAuthor')}</div>
            <div className="text-white/50 text-xs">{t('login.brand.quoteCommunity')}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════
   Google button
══════════════════════════════════════════════════════ */
const GoogleBtn = ({ onClick, disabled, label }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="w-full flex items-center justify-center gap-3 border border-outline-variant/60 bg-white hover:bg-surface-container-lowest rounded-xl py-3.5 font-semibold text-on-surface text-sm transition-all duration-200 hover:shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
  >
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
    {label}
  </button>
);

/* ══════════════════════════════════════════════════════
   Role selector
══════════════════════════════════════════════════════ */
const RoleSelector = ({ selected, onChange }) => {
  const { t } = useTranslation();
  const roles = [
    { value: 'user', label: t('login.roleUser'), icon: 'volunteer_activism' },
    { value: 'beneficiary', label: t('login.roleBeneficiary'), icon: 'health_and_safety' },
  ];
  return (
    <div>
      <label className="block text-sm font-semibold text-on-surface mb-2">{t('login.role')}</label>
      <div className="grid grid-cols-2 gap-3">
        {roles.map(({ value, label, icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            className={`flex items-center justify-center gap-2 border rounded-xl py-3 px-3 transition-all duration-200 text-sm font-semibold ${
              selected === value
                ? 'border-primary bg-primary/8 text-primary shadow-sm'
                : 'border-outline-variant/60 text-on-surface-variant hover:bg-surface-container-low hover:border-primary/40'
            }`}
          >
            <span
              className="material-symbols-outlined text-xl leading-none"
              style={{ fontVariationSettings: selected === value ? "'FILL' 1" : "'FILL' 0" }}
            >
              {icon}
            </span>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════
   Back link
══════════════════════════════════════════════════════ */
const BackLink = ({ onClick, label }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center justify-center gap-1.5 text-sm text-on-surface-variant hover:text-primary transition-colors mx-auto"
  >
    <span className="material-symbols-outlined text-base leading-none">arrow_forward</span>
    {label}
  </button>
);

/* ══════════════════════════════════════════════════════
   Main component
══════════════════════════════════════════════════════ */
const Login = () => {
  const navigate = useNavigate();
  const { login, googleLogin } = useAuth();
  const { t } = useTranslation();

  const [view, setView] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedRole, setSelectedRole] = useState('user');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showConfirmNewPass, setShowConfirmNewPass] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpType, setOtpType] = useState('register');
  const [storedOtp, setStoredOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [resendCountdown, setResendCountdown] = useState(0);
  const otpRefs = useRef([]);

  useEffect(() => {
    if (resendCountdown <= 0) return;
    const timer = setTimeout(() => setResendCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  const goToOtp = useCallback((type) => {
    setOtpType(type);
    setOtp(['', '', '', '', '', '']);
    setResendCountdown(60);
    setErrors({});
    setView('otp');
    setTimeout(() => otpRefs.current[0]?.focus(), 350);
  }, []);

  /* ─── Google login ─── */
  const handleGoogleSuccess = useGoogleLogin({
    scope: 'openid email profile',
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      // Prefer id_token (JWT) when openid scope is granted, fall back to access_token
      const credential = tokenResponse.id_token ?? tokenResponse.access_token;
      try {
        const data = await googleLogin(credential);
        notify.success(t('login.notify.loginSuccess'));
        navigate(homeForRole(data?.user?.role ?? data?.role));
      } catch {
        try {
          const userInfo = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
          }).then((r) => r.json());
          if (!userInfo.email) throw new Error('No email');
          await authService.register({
            fullName: userInfo.name || 'Google User',
            email: userInfo.email,
            phone: '0000000000',
            password: `GgUsr#${Math.random().toString(36).slice(-10)}`,
            role: ROLE_TO_NUMERIC[ROLES.USER],
          });
          const data = await googleLogin(credential);
          notify.success(t('login.notify.googleRegisterSuccess'));
          navigate(homeForRole(data?.user?.role ?? ROLES.USER));
        } catch {
          notify.error(t('login.notify.googleLoginFailed'));
        }
      } finally {
        setLoading(false);
      }
    },
    onError: () => notify.error(t('login.notify.googleError')),
  });

  /* ─── Login ─── */
  const handleLogin = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!email.trim()) errs.email = t('login.validation.emailRequired');
    if (!password) errs.password = t('login.validation.passwordRequired');
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      const data = await login({ email: email.trim(), password });
      notify.success(t('login.notify.loginSuccess'));
      const resolved = normalizeRole(data?.user?.role ?? data?.role) ?? ROLES.USER;
      navigate(homeForRole(resolved));
    } catch (err) {
      notify.error(extractErrorMessage(err, t('login.notify.loginFailed')));
    } finally {
      setLoading(false);
    }
  };

  /* ─── Register ─── */
  const handleRegister = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!fullName.trim()) errs.fullName = t('login.validation.fullNameRequired');
    if (!email.trim()) errs.email = t('login.validation.emailRequired');
    if (!phone.trim()) errs.phone = t('login.validation.phoneRequired');
    if (!password || password.length < 8) errs.password = t('login.validation.passwordMin');
    if (password !== confirmPassword) errs.confirmPassword = t('login.validation.passwordMatch');
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      const role = normalizeRole(selectedRole) ?? ROLES.USER;
      await authService.register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role: ROLE_TO_NUMERIC[role] ?? ROLE_TO_NUMERIC[ROLES.USER],
      });
      localStorage.setItem(STORAGE_KEYS.REGISTERED_NAME, fullName.trim());
      notify.success(t('login.notify.registerSuccess'));
      goToOtp('register');
    } catch (err) {
      notify.error(extractErrorMessage(err, t('login.notify.registerFailed')));
    } finally {
      setLoading(false);
    }
  };

  /* ─── Forgot password ─── */
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!email.trim()) { setErrors({ email: t('login.validation.emailRequired') }); return; }
    setErrors({});
    setLoading(true);
    try {
      await authService.forgotPassword(email.trim());
      notify.success(t('login.notify.forgotSuccess'));
      goToOtp('password');
    } catch (err) {
      notify.error(extractErrorMessage(err, t('login.notify.forgotFailed')));
    } finally {
      setLoading(false);
    }
  };

  /* ─── OTP verify ─── */
  const handleOtpVerify = async (e) => {
    e.preventDefault();
    const otpCode = otp.join('');
    if (otpCode.length < 6) { notify.error(t('login.notify.otpIncomplete')); return; }
    setLoading(true);
    try {
      if (otpType === 'register') {
        await authService.verifyOtp({ email: email.trim(), otpCode });
        notify.success(t('login.notify.otpVerifiedRegister'));
        setView('login');
      } else {
        await authService.verifyPasswordOtp({ email: email.trim(), otpCode });
        setStoredOtp(otpCode);
        notify.success(t('login.notify.otpVerifiedPassword'));
        setView('reset');
      }
    } catch (err) {
      notify.error(extractErrorMessage(err, t('login.notify.otpFailed')));
    } finally {
      setLoading(false);
    }
  };

  /* ─── Resend OTP ─── */
  const handleResendOtp = async () => {
    if (resendCountdown > 0 || loading) return;
    setLoading(true);
    try {
      await authService.forgotPassword(email.trim());
      setOtp(['', '', '', '', '', '']);
      setResendCountdown(60);
      notify.success(t('login.notify.resendSuccess'));
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch {
      notify.error(t('login.notify.resendFailed'));
    } finally {
      setLoading(false);
    }
  };

  /* ─── Reset password ─── */
  const handleResetPassword = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!newPassword || newPassword.length < 8) errs.newPassword = t('login.validation.passwordMin');
    if (newPassword !== confirmNewPassword) errs.confirmNewPassword = t('login.validation.passwordMatch');
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await authService.resetPassword({ email: email.trim(), otpCode: storedOtp, newPassword });
      notify.success(t('login.notify.resetSuccess'));
      setPassword('');
      setView('login');
    } catch (err) {
      notify.error(extractErrorMessage(err, t('login.notify.resetFailed')));
    } finally {
      setLoading(false);
    }
  };

  /* ─── OTP input handlers ─── */
  const handleOtpInput = (e, index) => {
    const val = e.target.value.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = val;
    setOtp(next);
    if (val && index < 5) otpRefs.current[index + 1]?.focus();
    if (val && index === 5) {
      const code = next.join('');
      if (code.length === 6) {
        setTimeout(() => handleOtpVerify({ preventDefault: () => {} }), 50);
      }
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        otpRefs.current[index - 1]?.focus();
      } else {
        const next = [...otp];
        next[index] = '';
        setOtp(next);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6).split('');
    const next = ['', '', '', '', '', ''];
    digits.forEach((d, i) => { next[i] = d; });
    setOtp(next);
    const lastIdx = Math.min(digits.length, 5);
    otpRefs.current[lastIdx]?.focus();
  };

  /* ══════════════════════════════════════════════
     VIEW RENDERERS
  ══════════════════════════════════════════════ */

  const renderLogin = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-on-surface mb-1.5" style={{ fontFamily: 'Cairo' }}>
          {t('login.loginTitle')}
        </h2>
        <p className="text-on-surface-variant text-sm">{t('login.loginSub')}</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-4" noValidate>
        <InputField
          label={t('login.email')}
          icon="mail"
          type="email"
          dir="ltr"
          placeholder="example@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          autoComplete="email"
          required
        />
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-sm font-semibold text-on-surface">{t('login.password')}</label>
            <button
              type="button"
              onClick={() => { setErrors({}); setView('forgot'); }}
              className="text-xs text-primary font-semibold hover:text-primary/75 transition-colors"
            >
              {t('login.forgotPassword')}
            </button>
          </div>
          <PasswordField
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            show={showPass}
            onToggle={() => setShowPass((v) => !v)}
            placeholder="••••••••"
            error={errors.password}
            autoComplete="current-password"
            required
          />
        </div>
        <SubmitBtn loading={loading} label={t('login.submitLogin')} loadingLabel={t('login.loadingLogin')} />
      </form>

      <Divider text={t('login.orContinueVia')} />

      <GoogleBtn onClick={() => handleGoogleSuccess()} disabled={loading} label={t('login.googleContinue')} />

      <p className="text-center text-sm text-on-surface-variant">
        {t('login.noAccount')}{' '}
        <button
          type="button"
          onClick={() => { setErrors({}); setView('register'); }}
          className="text-primary font-bold hover:text-primary/75 transition-colors"
        >
          {t('login.register')}
        </button>
      </p>
    </div>
  );

  const renderRegister = () => (
    <div className="space-y-5">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-on-surface mb-1.5" style={{ fontFamily: 'Cairo' }}>
          {t('login.registerTitle')}
        </h2>
        <p className="text-on-surface-variant text-sm">{t('login.registerSub')}</p>
      </div>

      <form onSubmit={handleRegister} className="space-y-4" noValidate>
        <InputField
          label={t('login.fullName')}
          icon="person"
          placeholder={t('login.fullNamePlaceholder')}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
          autoComplete="name"
          required
        />
        <InputField
          label={t('login.email')}
          icon="mail"
          type="email"
          dir="ltr"
          placeholder="ahmed@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          autoComplete="email"
          required
        />
        <InputField
          label={t('login.phone')}
          icon="call"
          type="tel"
          dir="ltr"
          placeholder={t('login.phonePlaceholder')}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={errors.phone}
          autoComplete="tel"
          required
        />
        <PasswordField
          label={t('login.password')}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          show={showPass}
          onToggle={() => setShowPass((v) => !v)}
          placeholder={t('login.passwordMinHint')}
          error={errors.password}
          autoComplete="new-password"
          required
        />
        <PasswordField
          label={t('login.confirmPassword')}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          show={showConfirmPass}
          onToggle={() => setShowConfirmPass((v) => !v)}
          placeholder="••••••••"
          error={errors.confirmPassword}
          autoComplete="new-password"
          required
        />
        <RoleSelector selected={selectedRole} onChange={setSelectedRole} />
        <SubmitBtn loading={loading} label={t('login.registerSubmit')} loadingLabel={t('login.registerLoading')} />
      </form>

      <p className="text-center text-sm text-on-surface-variant">
        {t('login.haveAccount')}{' '}
        <button
          type="button"
          onClick={() => { setErrors({}); setView('login'); }}
          className="text-primary font-bold hover:text-primary/75 transition-colors"
        >
          {t('login.backToLogin')}
        </button>
      </p>
    </div>
  );

  const renderForgot = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
          <span
            className="material-symbols-outlined text-primary text-3xl"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            lock_reset
          </span>
        </div>
        <h2 className="text-2xl font-bold text-on-surface mb-1.5" style={{ fontFamily: 'Cairo' }}>
          {t('login.forgot.title')}
        </h2>
        <p className="text-on-surface-variant text-sm max-w-xs mx-auto">
          {t('login.forgot.sub')}
        </p>
      </div>

      <form onSubmit={handleForgotPassword} className="space-y-4" noValidate>
        <InputField
          label={t('login.email')}
          icon="mail"
          type="email"
          dir="ltr"
          placeholder="example@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          autoComplete="email"
          required
        />
        <SubmitBtn loading={loading} label={t('login.forgot.submit')} loadingLabel={t('login.forgot.loading')} />
      </form>

      <BackLink onClick={() => { setErrors({}); setView('login'); }} label={t('login.backLink')} />
    </div>
  );

  const renderOtp = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
          <span
            className="material-symbols-outlined text-primary text-3xl"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            mark_email_read
          </span>
        </div>
        <h2 className="text-2xl font-bold text-on-surface mb-1.5" style={{ fontFamily: 'Cairo' }}>
          {t('login.otp.title')}
        </h2>
        <p className="text-on-surface-variant text-sm mb-1">
          {t('login.otp.sent')}
        </p>
        <p className="text-primary font-semibold text-sm" dir="ltr">
          {email || t('login.otp.emailFallback')}
        </p>
      </div>

      <form onSubmit={handleOtpVerify} className="space-y-6" noValidate>
        <div className="flex justify-center gap-2.5" dir="ltr">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { otpRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpInput(e, i)}
              onKeyDown={(e) => handleOtpKeyDown(e, i)}
              onPaste={handleOtpPaste}
              onFocus={(e) => e.target.select()}
              className={`w-12 h-14 text-center text-xl font-bold bg-white border-2 rounded-xl outline-none transition-all duration-200 ${
                digit
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-outline-variant/60 text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20'
              }`}
            />
          ))}
        </div>

        <SubmitBtn loading={loading} label={t('login.otp.submit')} loadingLabel={t('login.otp.loading')} />
      </form>

      <div className="text-center text-sm text-on-surface-variant">
        {t('login.otp.noCode')}{' '}
        {resendCountdown > 0 ? (
          <span className="text-outline">
            {t('login.otp.resendAfter', { count: resendCountdown })}
          </span>
        ) : (
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={loading}
            className="text-primary font-bold hover:text-primary/75 transition-colors disabled:opacity-50"
          >
            {t('login.otp.resend')}
          </button>
        )}
      </div>

      <BackLink onClick={() => { setErrors({}); setView('login'); }} label={t('login.backLink')} />
    </div>
  );

  const renderReset = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
          <span
            className="material-symbols-outlined text-primary text-3xl"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            password
          </span>
        </div>
        <h2 className="text-2xl font-bold text-on-surface mb-1.5" style={{ fontFamily: 'Cairo' }}>
          {t('login.reset.title')}
        </h2>
        <p className="text-on-surface-variant text-sm max-w-xs mx-auto">
          {t('login.reset.sub')}
        </p>
      </div>

      <form onSubmit={handleResetPassword} className="space-y-4" noValidate>
        <PasswordField
          label={t('login.reset.newPassword')}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          show={showNewPass}
          onToggle={() => setShowNewPass((v) => !v)}
          placeholder={t('login.passwordMinHint')}
          error={errors.newPassword}
          autoComplete="new-password"
          required
        />
        <PasswordField
          label={t('login.confirmPassword')}
          value={confirmNewPassword}
          onChange={(e) => setConfirmNewPassword(e.target.value)}
          show={showConfirmNewPass}
          onToggle={() => setShowConfirmNewPass((v) => !v)}
          placeholder="••••••••"
          error={errors.confirmNewPassword}
          autoComplete="new-password"
          required
        />
        <SubmitBtn loading={loading} label={t('login.reset.submit')} loadingLabel={t('login.reset.loading')} />
      </form>
    </div>
  );

  const viewMap = {
    login: renderLogin,
    register: renderRegister,
    forgot: renderForgot,
    otp: renderOtp,
    reset: renderReset,
  };

  /* ══════════════════════════════════════════════
     LAYOUT
  ══════════════════════════════════════════════ */
  return (
    <div className="min-h-screen flex bg-surface">
      {/* Left: Brand panel (desktop only) */}
      <div className="hidden lg:block lg:w-5/12 xl:w-[45%] sticky top-0 h-screen">
        <BrandPanel />
      </div>

      {/* Right: Form panel */}
      <div className="w-full lg:w-7/12 xl:w-[55%] flex flex-col items-center justify-center min-h-screen px-5 py-10 md:px-12">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8 text-center">
          <div className="inline-flex items-center gap-2.5 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span
                className="material-symbols-outlined text-white text-xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                volunteer_activism
              </span>
            </div>
            <span className="text-xl font-bold text-primary" style={{ fontFamily: 'Cairo' }}>
              {t('brand.fullName')}
            </span>
          </div>
        </div>

        <div className="w-full max-w-md">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              variants={pageVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {viewMap[view]?.() ?? null}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Login;
