import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HeartHandshake, Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { PATHS } from '../../constants/routes';
import { ROLES, normalizeRole } from '../../constants/roles';

const SOCIALS = [
  { icon: 'facebook', label: 'Facebook', href: '#' },
  { icon: 'close', label: 'X (Twitter)', href: '#' },
  { icon: 'photo_camera', label: 'Instagram', href: '#' },
  { icon: 'play_circle', label: 'YouTube', href: '#' },
];

const HEADER_H = 80;

const Footer = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const QUICK_LINKS = [
    { id: 'top', label: t('nav.home') },
    { id: 'campaigns', label: t('nav.campaigns') },
    { id: 'impact', label: t('nav.impact') },
  ];

  const scrollOrNavigate = (id) => {
    if (window.location.pathname === '/') {
      if (id === 'top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      const el = document.getElementById(id);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - HEADER_H, behavior: 'smooth' });
    } else {
      navigate('/', { state: { scrollTo: id } });
    }
  };

  const goVolunteer = () => {
    if (!user) { navigate(PATHS.LOGIN); return; }
    const role = normalizeRole(user.role);
    if (role === ROLES.BENEFICIARY) { navigate(PATHS.BENEFICIARY); return; }
    navigate(PATHS.USER_VOLUNTEER);
  };
  const goAuth = () => navigate(user ? PATHS.HOME : PATHS.LOGIN);
  const goCampaigns = () => navigate(PATHS.CAMPAIGNS);

  return (
    <footer className="relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      <div className="absolute inset-0 bg-[#0f0d16]" />
      <div className="absolute top-0 right-0 w-[600px] h-[400px] rounded-full bg-primary/8 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[300px] rounded-full bg-violet-900/20 blur-[80px] pointer-events-none" />

      <div className="relative z-10">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop pt-20 pb-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">

            {/* Brand col */}
            <div className="md:col-span-5">
              <button
                onClick={() => scrollOrNavigate('top')}
                className="flex items-center gap-3 mb-6 group"
              >
                <span className="w-11 h-11 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform duration-200">
                  <HeartHandshake className="w-5 h-5" />
                </span>
                <span className="text-white text-xl font-bold">
                  {t('brand.fullName')}
                </span>
              </button>

              <p className="text-white/55 leading-loose mb-8 max-w-sm text-[15px]">
                {t('footer.tagline')}
              </p>

              <div className="flex items-center gap-3">
                {SOCIALS.map(({ icon, label, href }) => (
                  <motion.a
                    key={label}
                    href={href}
                    aria-label={label}
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.12, y: -2 }}
                    whileTap={{ scale: 0.92 }}
                    className="w-10 h-10 rounded-xl bg-white/8 border border-white/10 flex items-center justify-center text-white/50 hover:text-primary hover:bg-primary/15 hover:border-primary/30 transition-all duration-200"
                  >
                    <span className="material-symbols-outlined text-lg">{icon}</span>
                  </motion.a>
                ))}
              </div>
            </div>

            {/* Links cols */}
            <div className="md:col-span-3">
              <h4 className="text-white font-bold mb-6 text-sm tracking-wider uppercase">
                {t('footer.quickLinks')}
              </h4>
              <ul className="space-y-4">
                {QUICK_LINKS.map(({ id, label }) => (
                  <li key={id}>
                    <button
                      onClick={() => scrollOrNavigate(id)}
                      className="group flex items-center gap-2 text-white/50 hover:text-white transition-colors duration-200 text-[15px]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-primary/50 group-hover:bg-primary transition-colors duration-200 shrink-0" />
                      {label}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    onClick={goCampaigns}
                    className="group flex items-center gap-2 text-white/50 hover:text-white transition-colors duration-200 text-[15px]"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary/50 group-hover:bg-primary transition-colors duration-200 shrink-0" />
                    {t('footer.allCampaigns')}
                  </button>
                </li>
                <li>
                  <button
                    onClick={goVolunteer}
                    className="group flex items-center gap-2 text-white/50 hover:text-white transition-colors duration-200 text-[15px]"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary/50 group-hover:bg-primary transition-colors duration-200 shrink-0" />
                    {t('footer.volunteerOpp')}
                  </button>
                </li>
                <li>
                  <button
                    onClick={goAuth}
                    className="group flex items-center gap-2 text-white/50 hover:text-white transition-colors duration-200 text-[15px]"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary/50 group-hover:bg-primary transition-colors duration-200 shrink-0" />
                    {user ? t('footer.homepageLink') : t('footer.loginLink')}
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact col */}
            <div className="md:col-span-4">
              <h4 className="text-white font-bold mb-6 text-sm tracking-wider uppercase">
                {t('footer.contactUs')}
              </h4>
              <ul className="space-y-5">
                <li>
                  <a
                    href="mailto:support@alkhair-eg.com"
                    className="flex items-center gap-3 text-white/50 hover:text-white transition-colors duration-200 group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-white/8 group-hover:bg-primary/20 flex items-center justify-center transition-colors duration-200 shrink-0">
                      <Mail className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-[15px]">support@alkhair-eg.com</span>
                  </a>
                </li>
                <li>
                  <a
                    href="tel:+201094567890"
                    className="flex items-center gap-3 text-white/50 hover:text-white transition-colors duration-200 group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-white/8 group-hover:bg-primary/20 flex items-center justify-center transition-colors duration-200 shrink-0">
                      <Phone className="w-4 h-4 text-primary" />
                    </div>
                    <span dir="ltr" className="text-[15px]">+20 109 456 7890</span>
                  </a>
                </li>
                <li className="flex items-center gap-3 text-white/50">
                  <div className="w-9 h-9 rounded-lg bg-white/8 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-[15px]">{t('footer.address')}</span>
                </li>
              </ul>

              <div className="mt-8 p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-white/70 text-sm mb-3 font-medium">{t('footer.newsletter')}</p>
                <div className="flex gap-2">
                  <input
                    type="email"
                    placeholder={t('footer.emailPlaceholder')}
                    className="flex-1 bg-white/8 border border-white/15 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/30 outline-none focus:border-primary/60 transition-colors duration-200"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary/30"
                  >
                    <ArrowUpRight className="w-4 h-4 text-white" />
                  </motion.button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="pt-8 border-t border-white/8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-white/35 text-sm text-center">
              {t('footer.rights', { year: new Date().getFullYear() })}
            </p>
            <div className="flex items-center gap-1">
              <span className="text-white/25 text-xs">{t('footer.madeWith')}</span>
              <span className="material-symbols-outlined text-red-400 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                favorite
              </span>
              <span className="text-white/25 text-xs">{t('footer.forCommunity')}</span>
            </div>
            <div className="flex items-center gap-4 text-white/30 text-xs">
              <button className="hover:text-white/60 transition-colors">{t('footer.privacy')}</button>
              <span className="w-px h-3 bg-white/15" />
              <button className="hover:text-white/60 transition-colors">{t('footer.terms')}</button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
