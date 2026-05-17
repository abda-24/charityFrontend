import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HeartHandshake, Menu, X, LayoutDashboard, LogIn, LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { useLogout } from '../../hooks/useLogout';
import { useLanguage } from '../../context/LanguageContext';
import { homeForRole, ROLES, normalizeRole } from '../../constants/roles';
import { PATHS } from '../../constants/routes';
import { cn } from '../../utils/cn';
import UserMenu from './UserMenu';
import LogoutConfirmModal from './LogoutConfirmModal';

const HEADER_H = 76;

const scrollToId = (id) => {
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - HEADER_H;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
};

const Header = () => {
  const { t } = useTranslation();
  const { toggleLanguage } = useLanguage();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('top');
  const isHome = pathname === '/';

  const NAV_SECTIONS = [
    { id: 'top', label: t('nav.home') },
    { id: 'impact', label: t('nav.impact') },
  ];

  // All scrollable section IDs on the home page (superset of NAV_SECTIONS)
  const ALL_SECTION_IDS = ['top', 'campaigns', 'impact'];

  const {
    confirmOpen: logoutConfirmOpen,
    signingOut: logoutSigningOut,
    requestLogout,
    cancelLogout,
    confirmLogout,
  } = useLogout();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      if (!isHome) return;
      const ids = [...ALL_SECTION_IDS].reverse();
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= HEADER_H + 32) {
          setActiveSection(id);
          return;
        }
      }
      setActiveSection('top');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHome]);

  useEffect(() => {
    if (!isHome) setActiveSection(null);
  }, [isHome]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const goToSection = useCallback(
    (id) => {
      setMenuOpen(false);
      if (isHome) {
        scrollToId(id);
      } else {
        navigate('/', { state: { scrollTo: id } });
      }
    },
    [isHome, navigate],
  );

  const goToVolunteer = useCallback(() => {
    setMenuOpen(false);
    if (!user) { navigate(PATHS.LOGIN); return; }
    const role = normalizeRole(user.role);
    if (role === ROLES.BENEFICIARY) { navigate(PATHS.BENEFICIARY); return; }
    navigate(PATHS.USER_VOLUNTEER);
  }, [user, navigate]);

  const goToCampaigns = useCallback(() => {
    setMenuOpen(false);
    if (isHome) {
      scrollToId('campaigns');
    } else {
      navigate(PATHS.CAMPAIGNS);
    }
  }, [isHome, navigate]);

  const goToAccount = useCallback(() => {
    setMenuOpen(false);
    navigate(user ? homeForRole(user.role) : PATHS.LOGIN);
  }, [user, navigate]);

  const navBtnClass = (id) =>
    cn(
      'relative px-4 py-2 rounded-lg font-semibold transition-all duration-200',
      isHome && activeSection === id
        ? 'text-primary bg-primary/10 font-bold'
        : 'text-on-surface-variant hover:text-primary hover:bg-primary/5',
    );

  const campaignsBtnClass = cn(
    'px-4 py-2 rounded-lg font-semibold transition-all duration-200',
    pathname === PATHS.CAMPAIGNS || (isHome && activeSection === 'campaigns')
      ? 'text-primary bg-primary/10 font-bold'
      : 'text-on-surface-variant hover:text-primary hover:bg-primary/5',
  );

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        scrolled
          ? 'bg-surface/90 backdrop-blur-xl shadow-sm border-b border-outline-variant/30'
          : 'bg-transparent',
      )}
    >
      <nav className="max-w-container-max mx-auto flex items-center justify-between gap-4 px-margin-mobile md:px-margin-desktop py-4">
        {/* Logo */}
        <Link to={PATHS.HOME} className="flex items-center gap-2.5 shrink-0 group">
          <span className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-md shadow-primary/20 group-hover:scale-105 transition-transform duration-200">
            <HeartHandshake className="w-5 h-5" />
          </span>
          <span className="font-display-md text-headline-sm text-primary">
            {t('brand.name')}
          </span>
        </Link>

        {/* Desktop nav */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_SECTIONS.map((item) => (
            <li key={item.id}>
              <button onClick={() => goToSection(item.id)} className={navBtnClass(item.id)}>
                {item.label}
                {isHome && activeSection === item.id && (
                  <motion.span
                    layoutId="nav-indicator"
                    className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-primary"
                  />
                )}
              </button>
            </li>
          ))}
          <li>
            <button
              onClick={goToCampaigns}
              className={campaignsBtnClass}
            >
              {t('nav.campaigns')}
            </button>
          </li>
          <li>
            <button
              onClick={goToVolunteer}
              className="px-4 py-2 rounded-lg font-semibold text-on-surface-variant hover:text-primary hover:bg-primary/5 transition-all duration-200"
            >
              {t('nav.volunteer')}
            </button>
          </li>
        </ul>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          {/* Language toggle */}
          <button
            onClick={toggleLanguage}
            className="px-3 py-1.5 rounded-lg text-sm font-semibold text-on-surface-variant hover:text-primary hover:bg-primary/5 transition-all duration-200 border border-outline-variant/40"
          >
            {t('lang.toggle')}
          </button>
          {user ? (
            <UserMenu />
          ) : (
            <button
              onClick={goToAccount}
              className="flex items-center gap-2 bg-primary text-on-primary px-6 py-2.5 rounded-full font-bold shadow-sm hover:bg-primary/105 hover:-translate-y-px active:scale-95 transition-all duration-200"
            >
              <LogIn className="w-4 h-4" />
              {t('nav.login')}
            </button>
          )}
        </div>

        {/* Mobile toggle */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={toggleLanguage}
            className="px-2.5 py-1 rounded-lg text-xs font-semibold text-on-surface-variant border border-outline-variant/40 hover:text-primary hover:bg-primary/5 transition-colors"
          >
            {t('lang.toggle')}
          </button>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={t('nav.menu')}
            className="p-2 rounded-lg text-on-surface hover:bg-surface-container-high transition-colors"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="md:hidden overflow-hidden bg-surface border-b border-outline-variant/30 shadow-sm"
          >
            <ul className="flex flex-col p-4 gap-1">
              {NAV_SECTIONS.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => goToSection(item.id)}
                    className={cn(
                      'w-full text-start px-4 py-3 rounded-xl font-semibold transition-all duration-200',
                      isHome && activeSection === item.id
                        ? 'text-primary bg-primary/10 font-bold'
                        : 'text-on-surface hover:bg-primary/5 hover:text-primary',
                    )}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={goToCampaigns}
                  className={cn(
                    'w-full text-start px-4 py-3 rounded-xl font-semibold transition-all duration-200',
                    pathname === PATHS.CAMPAIGNS || (isHome && activeSection === 'campaigns')
                      ? 'text-primary bg-primary/10 font-bold'
                      : 'text-on-surface hover:bg-primary/5 hover:text-primary',
                  )}
                >
                  {t('nav.campaigns')}
                </button>
              </li>
              <li>
                <button
                  onClick={goToVolunteer}
                  className="w-full text-start px-4 py-3 rounded-xl text-on-surface font-semibold hover:bg-primary/5 hover:text-primary transition-all duration-200"
                >
                  {t('nav.volunteer')}
                </button>
              </li>
              <li className="pt-2">
                <button
                  onClick={goToAccount}
                  className="w-full flex items-center justify-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-xl font-bold shadow-sm active:scale-95 transition-transform"
                >
                  {user ? (
                    <>
                      <LayoutDashboard className="w-4 h-4" />
                      {t('nav.dashboard')}
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      {t('nav.login')}
                    </>
                  )}
                </button>
              </li>
              {user && (
                <li>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      requestLogout();
                    }}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold border border-error/30 text-error hover:bg-error/8 active:scale-95 transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    {t('nav.logout')}
                  </button>
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <LogoutConfirmModal
        open={logoutConfirmOpen}
        onCancel={cancelLogout}
        onConfirm={confirmLogout}
        loading={logoutSigningOut}
        userName={user?.fullName || user?.userName || ''}
      />
    </header>
  );
};

export default Header;
