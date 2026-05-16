import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import campaignService from '../../services/campaign.service';
import { useAuth } from '../../hooks/useAuth';
import { homeForRole, ROLES, normalizeRole } from '../../constants/roles';
import { PATHS, campaignDetailPath } from '../../constants/routes';
import notify from '../../utils/notify';

const STATS_CONFIG = [
  { value: 1500000, display: '1.5M+', key: 'donations', icon: 'payments' },
  { value: 45000, display: '45K+', key: 'beneficiaries', icon: 'people' },
  { value: 12000, display: '12K+', key: 'volunteers', icon: 'volunteer_activism' },
  { value: 850, display: '850+', key: 'opportunities', icon: 'campaign' },
];

const HEADER_H = 80;

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.13 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.7 } },
};

const CountUp = ({ target, duration = 1800 }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  useEffect(() => {
    if (!inView) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(ease * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, target, duration]);

  return <span ref={ref}>{count.toLocaleString()}</span>;
};

const SectionLabel = ({ children }) => (
  <span className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-bold mb-5">
    {children}
  </span>
);

const SectionHeading = ({ children, className = '' }) => (
  <h2
    className={`text-4xl md:text-5xl font-bold text-on-surface leading-tight mb-4 ${className}`}
    style={{ fontFamily: 'Cairo, sans-serif' }}
  >
    {children}
  </h2>
);

const Home = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState(null);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const fallbackCampaigns = t('home.fallbackCampaigns', { returnObjects: true });

  const FALLBACK_CAMPAIGNS = [
    {
      id: 1,
      title: fallbackCampaigns[0]?.title,
      description: fallbackCampaigns[0]?.description,
      targetAmount: 100000,
      progressPercentage: 75,
      category: fallbackCampaigns[0]?.category,
      imageUrl: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=700&h=480&fit=crop&q=85',
    },
    {
      id: 2,
      title: fallbackCampaigns[1]?.title,
      description: fallbackCampaigns[1]?.description,
      targetAmount: 50000,
      progressPercentage: 40,
      category: fallbackCampaigns[1]?.category,
      imageUrl: 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=700&h=480&fit=crop&q=85',
    },
    {
      id: 3,
      title: fallbackCampaigns[2]?.title,
      description: fallbackCampaigns[2]?.description,
      targetAmount: 200000,
      progressPercentage: 90,
      category: fallbackCampaigns[2]?.category,
      imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&h=480&fit=crop&q=85',
    },
  ];

  const stepsData = t('home.steps', { returnObjects: true });
  const STEPS = [
    {
      ...stepsData[0],
      image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1100&h=760&fit=crop&q=85',
    },
    {
      ...stepsData[1],
      image: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=1100&h=760&fit=crop&q=85',
    },
    {
      ...stepsData[2],
      image: 'https://images.unsplash.com/photo-1542810634-71277d95dcbb?w=1100&h=760&fit=crop&q=85',
    },
  ];

  const TRUST_PILLARS = t('home.trustPillars', { returnObjects: true });
  const PARTNERS = t('home.partners', { returnObjects: true });
  const TESTIMONIALS_DATA = t('home.testimonials', { returnObjects: true });

  const TESTIMONIALS = [
    { ...TESTIMONIALS_DATA[0], avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&q=80', stars: 5 },
    { ...TESTIMONIALS_DATA[1], avatar: 'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=100&h=100&fit=crop&q=80', stars: 5 },
    { ...TESTIMONIALS_DATA[2], avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&q=80', stars: 5 },
  ];

  useEffect(() => {
    campaignService
      .getAll()
      .then((data) => { if (Array.isArray(data) && data.length > 0) setCampaigns(data.slice(0, 3)); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const { scrollTo } = location.state || {};
    if (!scrollTo) return;
    navigate(location.pathname, { replace: true, state: {} });
    const run = () => {
      if (scrollTo === 'top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      const el = document.getElementById(scrollTo);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - HEADER_H, behavior: 'smooth' });
    };
    const timer = setTimeout(run, 120);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  const displayCampaigns = campaigns || FALLBACK_CAMPAIGNS;

  const goVolunteer = () => {
    if (!user) { navigate(PATHS.LOGIN); return; }
    const role = normalizeRole(user.role);
    if (role === ROLES.BENEFICIARY) {
      notify.info(t('volunteer.noAccessBeneficiary', { defaultValue: '' }));
      navigate(PATHS.BENEFICIARY);
      return;
    }
    navigate(PATHS.USER_VOLUNTEER);
  };

  const goCampaigns = () => navigate(PATHS.CAMPAIGNS);

  const goDonate = (campaignId) => {
    if (!user) { navigate(PATHS.LOGIN); return; }
    navigate(campaignDetailPath(campaignId), { state: { openDonate: true } });
  };

  const trustBullets = t('home.volunteerCta.trust', { returnObjects: true });

  return (
    <div className="overflow-x-hidden bg-surface">

      {/* HERO */}
      <section
        id="top"
        ref={heroRef}
        className="relative min-h-[100svh] flex flex-col items-center justify-center overflow-hidden"
      >
        <motion.div className="absolute inset-0 z-0" style={{ y: heroY }}>
          <img
            src="https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=1920&q=90&fit=crop"
            alt=""
            className="w-full h-full object-cover object-center scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a0810]/75 via-[#1a1030]/55 to-[#0a0810]/90" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#4f378a]/30 via-transparent to-transparent" />
        </motion.div>

        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <motion.div
            className="absolute -top-20 -right-20 w-[500px] h-[500px] rounded-full bg-primary/20 blur-[100px]"
            animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-violet-600/15 blur-[80px]"
            animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          />
        </div>

        <motion.div
          className="relative z-10 text-center text-white px-5 md:px-10 max-w-5xl mx-auto pt-10"
          style={{ opacity: heroOpacity }}
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={fadeUp} className="mb-8">
            <span className="inline-flex items-center gap-2.5 bg-white/10 backdrop-blur-md border border-white/20 text-white/90 px-5 py-2.5 rounded-full text-sm font-semibold">
              <span
                className="material-symbols-outlined text-[16px] leading-none text-yellow-300"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                auto_awesome
              </span>
              {t('home.hero.badge')}
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-5xl sm:text-6xl md:text-[80px] font-bold mb-6 leading-[1.05] tracking-tight"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            <span className="block text-white drop-shadow-lg">{t('home.hero.headline1')}</span>
            <span className="block mt-1 bg-gradient-to-l from-[#cfbcff] via-[#e9ddff] to-[#a594f9] bg-clip-text text-transparent">
              {t('home.hero.headline2')}
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto leading-loose mb-10"
            dangerouslySetInnerHTML={{ __html: t('home.hero.sub') }}
          />

          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center mb-14">
            <motion.button
              onClick={goCampaigns}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              className="group inline-flex items-center justify-center gap-3 bg-primary text-white px-9 py-4 rounded-full font-bold text-lg shadow-2xl shadow-primary/50 transition-colors duration-200 hover:bg-[#5a3fa0]"
            >
              <span
                className="material-symbols-outlined text-xl leading-none group-hover:scale-110 transition-transform"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                favorite
              </span>
              {t('home.hero.ctaCampaigns')}
            </motion.button>

            <motion.button
              onClick={goVolunteer}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              className="group inline-flex items-center justify-center gap-3 bg-white/12 backdrop-blur-sm border border-white/30 text-white px-9 py-4 rounded-full font-bold text-lg hover:bg-white/20 transition-all duration-200"
            >
              <span
                className="material-symbols-outlined text-xl leading-none"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                volunteer_activism
              </span>
              {t('home.hero.ctaVolunteer')}
            </motion.button>
          </motion.div>

          <motion.div variants={fadeIn} className="flex items-center justify-center gap-4 flex-wrap">
            <div className="flex -space-x-3 space-x-reverse">
              {[
                'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=48&h=48&fit=crop&q=80',
                'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=48&h=48&fit=crop&q=80',
                'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=48&h=48&fit=crop&q=80',
                'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=48&h=48&fit=crop&q=80',
              ].map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt=""
                  className="w-10 h-10 rounded-full border-2 border-white/30 object-cover"
                />
              ))}
              <div className="w-10 h-10 rounded-full border-2 border-white/30 bg-primary flex items-center justify-center text-white text-xs font-bold">
                +12K
              </div>
            </div>
            <div
              className="text-white/70 text-sm"
              dangerouslySetInnerHTML={{ __html: t('home.hero.trustCount') }}
            />
            <div className="flex gap-0.5">
              {[0,1,2,3,4].map(i => (
                <span key={i} className="material-symbols-outlined text-yellow-400 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                  star
                </span>
              ))}
              <span className="text-white/70 text-sm ms-1">4.9/5</span>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.6 }}
        >
          <span className="text-white/50 text-xs tracking-widest uppercase">{t('home.hero.scrollHint')}</span>
          <motion.div animate={{ y: [0, 7, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}>
            <span className="material-symbols-outlined text-white/40 text-3xl">expand_more</span>
          </motion.div>
        </motion.div>
      </section>

      {/* STATS */}
      <section className="relative z-20 -mt-16 px-5 md:px-16 pb-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            className="rounded-3xl overflow-hidden shadow-2xl"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="bg-white/80 backdrop-blur-2xl border border-white/60 grid grid-cols-2 md:grid-cols-4">
              {STATS_CONFIG.map((stat, i) => (
                <motion.div
                  key={i}
                  className={`group relative flex flex-col items-center justify-center text-center px-6 py-8 cursor-default
                    ${i < STATS_CONFIG.length - 1 ? 'border-e border-outline-variant/20' : ''}
                    hover:bg-primary/5 transition-colors duration-300`}
                  whileHover={{ y: -2 }}
                >
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center mx-auto mb-3 transition-colors duration-300">
                    <span
                      className="material-symbols-outlined text-primary text-2xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      {stat.icon}
                    </span>
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-1.5" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {stat.display}
                  </div>
                  <div className="text-sm text-on-surface-variant font-medium">{t(`home.stats.${stat.key}`)}</div>
                  <div className="absolute bottom-0 inset-x-0 h-0.5 bg-gradient-to-r from-primary to-secondary scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CAMPAIGNS */}
      <section id="campaigns" className="py-28 px-5 md:px-16 bg-surface-container-low relative overflow-hidden">
        <div className="absolute top-0 left-0 w-[600px] h-[600px] rounded-full bg-primary/3 blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-secondary/3 blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none" />

        <div className="max-w-6xl mx-auto relative">
          <motion.div
            className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div>
              <span className="inline-flex items-center gap-2 bg-red-50 text-red-600 px-4 py-1.5 rounded-full text-sm font-bold mb-5 border border-red-100">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                {t('home.campaigns.urgentBadge')}
              </span>
              <SectionHeading>{t('home.campaigns.heading')}</SectionHeading>
              <p className="text-lg text-on-surface-variant max-w-lg leading-relaxed">
                {t('home.campaigns.subheading')}
              </p>
            </div>
            <motion.button
              onClick={goCampaigns}
              whileHover={{ scale: 1.03, x: -4 }}
              whileTap={{ scale: 0.97 }}
              className="hidden md:inline-flex items-center gap-2.5 text-primary font-bold border-2 border-primary/20 px-6 py-3 rounded-full hover:bg-primary/10 hover:border-primary/40 transition-all duration-200 shrink-0 whitespace-nowrap bg-white shadow-sm"
            >
              {t('home.campaigns.viewAll')}
              <span className="material-symbols-outlined text-xl leading-none">arrow_back</span>
            </motion.button>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {displayCampaigns.map((c, i) => (
              <CampaignCard
                key={c.id ?? i}
                campaign={c}
                onCardClick={() => navigate(campaignDetailPath(c.id))}
                onDonate={() => goDonate(c.id)}
                index={i}
              />
            ))}
          </motion.div>

          <div className="mt-12 text-center md:hidden">
            <button
              onClick={goCampaigns}
              className="inline-flex items-center gap-2 text-primary font-bold border-2 border-primary/25 px-8 py-3.5 rounded-full hover:bg-primary/5 transition-colors bg-white shadow-sm"
            >
              {t('home.campaigns.viewAll')}
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
          </div>
        </div>
      </section>

      {/* IMPACT */}
      <section id="impact" className="relative overflow-hidden bg-[#fbfaf6]">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, #1a1830 1px, transparent 1px)', backgroundSize: '22px 22px' }}
        />
        <div
          aria-hidden="true"
          className="absolute -top-40 right-0 w-[600px] h-[600px] rounded-full bg-amber-200/20 blur-[120px] pointer-events-none"
        />

        <div className="relative max-w-5xl mx-auto px-5 md:px-10 py-24 md:py-36">
          <motion.div
            className="max-w-2xl mb-20 md:mb-28"
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="inline-flex items-center gap-3 text-primary text-[13px] font-bold tracking-[0.18em] uppercase mb-6">
              <span className="w-9 h-px bg-primary" />
              {t('home.impact.howLabel')}
            </span>
            <h2
              className="text-[40px] md:text-[60px] font-bold text-[#1a1830] leading-[1.1] mb-6 tracking-tight"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              {t('home.impact.howHeading1')}
              <br className="hidden md:block" />
              <span className="text-primary">{t('home.impact.howHeading2')}</span>
            </h2>
            <p className="text-lg md:text-xl text-[#5d5a6e] leading-loose">
              {t('home.impact.howBody')}
            </p>
          </motion.div>

          <div className="space-y-20 md:space-y-32">
            {STEPS.map((s, i) => (
              <StepRow key={s.num} step={s} reverse={i % 2 === 1} />
            ))}
          </div>

          <div aria-hidden="true" className="my-24 md:my-32 h-px bg-gradient-to-r from-transparent via-[#1a1830]/15 to-transparent" />

          <motion.div
            className="max-w-2xl mb-12 md:mb-16"
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-3 text-emerald-700 text-[13px] font-bold tracking-[0.18em] uppercase mb-6">
              <span className="w-9 h-px bg-emerald-700" />
              {t('home.impact.trustLabel')}
            </span>
            <h2
              className="text-[34px] md:text-[52px] font-bold text-[#1a1830] leading-[1.12] mb-6 tracking-tight"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              {t('home.impact.trustHeading1')}
              <span className="text-emerald-700"> {t('home.impact.trustHeading2')}</span>
            </h2>
            <p className="text-lg text-[#5d5a6e] leading-loose">
              {t('home.impact.trustBody')}
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 bg-[#e8e5db] rounded-[28px] overflow-hidden border border-[#1a1830]/8 shadow-[0_30px_60px_-30px_rgba(26,24,48,0.18)] gap-px"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
          >
            {TRUST_PILLARS.map((p, i) => (
              <TrustPillar key={i} pillar={p} />
            ))}
          </motion.div>

          <motion.figure
            className="mt-20 md:mt-28 max-w-3xl mx-auto text-center"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65 }}
          >
            <span aria-hidden="true" className="block text-primary/15 text-7xl leading-none mb-2 font-serif">"</span>
            <blockquote
              className="text-2xl md:text-[30px] font-medium text-[#1a1830] leading-[1.6]"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              {t('home.impact.quoteText')}
            </blockquote>
            <figcaption className="mt-8 flex items-center justify-center gap-3 text-[#5d5a6e] text-sm">
              <span className="w-10 h-px bg-[#5d5a6e]/40" />
              <span className="font-semibold text-[#1a1830]">{t('home.impact.quoteName')}</span>
              <span>—</span>
              <span>{t('home.impact.quoteRole')}</span>
              <span className="w-10 h-px bg-[#5d5a6e]/40" />
            </figcaption>
          </motion.figure>

          <div className="mt-20 md:mt-24 pt-10 border-t border-[#1a1830]/8">
            <p className="text-center text-[11px] font-bold text-[#5d5a6e]/70 tracking-[0.22em] uppercase mb-8">
              {t('home.impact.verifiedBy')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5 md:gap-x-12">
              {PARTNERS.map((p, i) => (
                <span
                  key={i}
                  className="text-[#1a1830]/55 hover:text-[#1a1830] transition-colors duration-300 font-bold text-base md:text-lg whitespace-nowrap"
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-28 px-5 md:px-16 bg-surface-container-low relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full bg-primary/3 blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto relative">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <SectionLabel>{t('home.testimonials.label')}</SectionLabel>
            <SectionHeading>{t('home.testimonials.heading')}</SectionHeading>
            <p className="text-lg text-on-surface-variant max-w-2xl mx-auto">
              {t('home.testimonials.sub')}
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-7"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {TESTIMONIALS.map((testimonial, i) => (
              <TestimonialCard key={i} testimonial={testimonial} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* VOLUNTEER CTA */}
      <section className="relative overflow-hidden py-32 px-5 md:px-16">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=1920&q=85&fit=crop"
            alt=""
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#1a0a3a]/95 via-[#4f378a]/80 to-[#1a0a3a]/90" />
        </div>

        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute top-1/2 right-0 w-96 h-96 rounded-full bg-violet-600/20 blur-3xl"
            animate={{ y: [-20, 20, -20] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="w-24 h-24 rounded-3xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center mx-auto mb-8 shadow-xl">
              <span
                className="material-symbols-outlined text-white text-5xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                volunteer_activism
              </span>
            </div>

            <h2
              className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              {t('home.volunteerCta.heading1')}
              <span className="block mt-1 bg-gradient-to-l from-[#cfbcff] to-[#a594f9] bg-clip-text text-transparent">
                {t('home.volunteerCta.heading2')}
              </span>
            </h2>

            <p
              className="text-white/75 text-xl mb-12 max-w-2xl mx-auto leading-loose"
              dangerouslySetInnerHTML={{ __html: t('home.volunteerCta.body') }}
            />

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                onClick={goVolunteer}
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center justify-center gap-3 bg-white text-primary px-10 py-4 rounded-full font-bold text-lg hover:bg-surface-container-low transition-all duration-200 shadow-2xl shadow-black/30"
              >
                <span className="material-symbols-outlined text-xl leading-none" style={{ fontVariationSettings: "'FILL' 1" }}>
                  search
                </span>
                {t('home.volunteerCta.ctaBrowse')}
              </motion.button>

              <motion.button
                onClick={() => navigate(user ? homeForRole(user.role) : PATHS.LOGIN)}
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center justify-center gap-3 border-2 border-white/35 text-white px-10 py-4 rounded-full font-bold text-lg hover:bg-white/15 hover:border-white/60 transition-all duration-200 backdrop-blur-sm"
              >
                <span className="material-symbols-outlined text-xl leading-none">
                  {user ? 'dashboard' : 'person_add'}
                </span>
                {user ? t('home.volunteerCta.ctaDashboard') : t('home.volunteerCta.ctaRegister')}
              </motion.button>
            </div>

            <div className="flex flex-wrap justify-center gap-6 mt-12 text-white/60 text-sm">
              {trustBullets.map((item, i) => (
                <span key={i} className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-400 text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
                    check_circle
                  </span>
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

const StepRow = ({ step, reverse }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-14 items-center"
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={`md:col-span-7 ${reverse ? 'md:order-2' : ''}`}>
        <div className="relative rounded-[24px] overflow-hidden aspect-[16/11] bg-gradient-to-br from-[#e8e5db] to-[#d9d4c5] shadow-[0_30px_60px_-25px_rgba(26,24,48,0.35)] ring-1 ring-[#1a1830]/5">
          {!imgFailed ? (
            <motion.img
              src={step.image}
              alt={step.imageAlt}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
              initial={{ scale: 1.06 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-[#1a1830]/40">
              <span className="material-symbols-outlined text-7xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                volunteer_activism
              </span>
            </div>
          )}
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#1a1830]/55 via-[#1a1830]/15 to-transparent pointer-events-none" />
          <div className="absolute bottom-4 right-4 left-4 flex">
            <div className="inline-flex items-center gap-2 bg-white/95 backdrop-blur-sm px-3.5 py-2 rounded-full text-[12px] font-semibold text-[#1a1830] shadow-md border border-white/60 max-w-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="truncate">{step.caption}</span>
            </div>
          </div>
        </div>
      </div>

      <div className={`md:col-span-5 ${reverse ? 'md:order-1' : ''}`}>
        <div className="flex items-baseline gap-3 mb-5">
          <span className="text-primary text-sm font-bold tracking-[0.25em]">{step.num}</span>
          <span className="h-px flex-1 bg-[#1a1830]/15" />
        </div>
        <h3
          className="text-[26px] md:text-[34px] font-bold text-[#1a1830] leading-[1.2] mb-5 tracking-tight"
          style={{ fontFamily: 'Cairo, sans-serif' }}
        >
          {step.title}
        </h3>
        <p className="text-[#5d5a6e] text-base md:text-[17px] leading-loose mb-7">{step.body}</p>
        <div className="inline-flex items-center gap-2.5 text-primary text-sm font-semibold bg-primary/8 px-4 py-2 rounded-full border border-primary/15">
          <span className="material-symbols-outlined text-[18px] leading-none" style={{ fontVariationSettings: "'FILL' 1" }}>
            {step.proofIcon}
          </span>
          {step.proof}
        </div>
      </div>
    </motion.div>
  );
};

const TrustPillar = ({ pillar }) => (
  <motion.div
    variants={fadeUp}
    className="bg-[#fbfaf6] px-7 py-9 md:px-9 md:py-12 flex flex-col gap-3 hover:bg-white transition-colors duration-300"
  >
    <div className="flex items-center gap-2 text-emerald-700 text-[11px] font-bold tracking-[0.18em] uppercase mb-1">
      <span className="material-symbols-outlined text-[16px] leading-none" style={{ fontVariationSettings: "'FILL' 1" }}>
        {pillar.icon}
      </span>
      {pillar.eyebrow}
    </div>
    <div className="text-[44px] md:text-[56px] font-bold text-[#1a1830] leading-none tracking-tight" style={{ fontFamily: 'Cairo, sans-serif' }}>
      {pillar.metric}
    </div>
    <p className="text-[15px] md:text-base text-[#1a1830] font-semibold leading-snug mt-1">{pillar.label}</p>
    <p className="text-sm text-[#5d5a6e] leading-relaxed">{pillar.detail}</p>
  </motion.div>
);

const CampaignCard = ({ campaign, onCardClick, onDonate, index }) => {
  const { t } = useTranslation();
  const progress = Math.min(campaign.progressPercentage ?? 0, 100);
  const target =
    typeof campaign.targetAmount === 'number'
      ? campaign.targetAmount.toLocaleString()
      : campaign.targetAmount;
  const img = campaign.imageUrl || campaign.coverImageUrl || null;

  const urgency = progress >= 80
    ? t('home.campaigns.urgencyNear')
    : progress >= 50
    ? t('home.campaigns.urgencyOngoing')
    : t('home.campaigns.urgencyNeeded');
  const urgencyColor = progress >= 80
    ? 'text-emerald-600 bg-emerald-50 border-emerald-200'
    : progress >= 50
    ? 'text-amber-600 bg-amber-50 border-amber-200'
    : 'text-red-600 bg-red-50 border-red-200';

  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -8 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={onCardClick}
      className="group bg-surface-container-lowest rounded-3xl overflow-hidden border border-outline-variant/15 shadow-md hover:shadow-2xl transition-shadow duration-500 flex flex-col cursor-pointer"
    >
      <div className="relative h-56 overflow-hidden shrink-0">
        {img ? (
          <img
            src={img}
            alt={campaign.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div className="w-full h-full bg-primary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <span className="absolute top-4 end-4 bg-white/95 backdrop-blur-sm text-primary px-3.5 py-1.5 rounded-full text-xs font-bold shadow-sm border border-white/60">
          {campaign.category || t('home.campaigns.general')}
        </span>
        <span className={`absolute top-4 start-4 px-3 py-1.5 rounded-full text-xs font-bold border ${urgencyColor}`}>
          {urgency}
        </span>
      </div>

      <div className="p-7 flex flex-col flex-1">
        <h3 className="text-xl font-bold text-on-surface mb-2.5" style={{ fontFamily: 'Cairo, sans-serif' }}>
          {campaign.title}
        </h3>
        <p className="text-on-surface-variant text-sm leading-relaxed mb-6 flex-1 line-clamp-2">
          {campaign.description}
        </p>

        <div className="mb-6">
          <div className="flex justify-between items-center mb-2.5">
            <span className="text-xs text-on-surface-variant font-medium">
              {t('home.campaigns.target', { amount: target })}
            </span>
            <span className="text-sm text-primary font-bold">{progress}%</span>
          </div>
          <div className="w-full bg-surface-variant rounded-full h-2.5 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-l from-primary to-[#6750a4]"
              initial={{ width: 0 }}
              whileInView={{ width: `${progress}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.1 + index * 0.1 }}
            />
          </div>
        </div>

        <motion.button
          onClick={(e) => { e.stopPropagation(); onDonate(); }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="w-full bg-gradient-to-l from-primary to-[#6750a4] text-white py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2.5 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow duration-200"
        >
          <span className="material-symbols-outlined text-base leading-none" style={{ fontVariationSettings: "'FILL' 1" }}>
            favorite
          </span>
          {t('home.campaigns.donate')}
        </motion.button>
      </div>
    </motion.div>
  );
};

const TestimonialCard = ({ testimonial }) => (
  <motion.div
    variants={fadeUp}
    whileHover={{ y: -5 }}
    className="group bg-surface-container-lowest rounded-3xl p-8 border border-outline-variant/15 shadow-sm hover:shadow-xl transition-all duration-400 relative overflow-hidden flex flex-col"
  >
    <div className="absolute -top-3 -right-3 text-primary/8 pointer-events-none select-none">
      <span className="material-symbols-outlined text-[120px]" style={{ fontVariationSettings: "'FILL' 1" }}>
        format_quote
      </span>
    </div>

    <div className="flex gap-0.5 mb-5">
      {[0,1,2,3,4].map(i => (
        <span key={i} className="material-symbols-outlined text-yellow-400 text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
          star
        </span>
      ))}
    </div>

    <p className="text-on-surface text-[15px] leading-relaxed mb-7 flex-1 relative z-10">
      "{testimonial.quote}"
    </p>

    <div className="flex items-center gap-3 pt-5 border-t border-outline-variant/20">
      <img
        src={testimonial.avatar}
        alt={testimonial.name}
        className="w-12 h-12 rounded-2xl object-cover border-2 border-primary/15 shadow-sm"
      />
      <div>
        <p className="font-bold text-on-surface text-sm">{testimonial.name}</p>
        <p className="text-on-surface-variant text-xs mt-0.5">{testimonial.role}</p>
      </div>
      <div className="ms-auto w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
        <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
          verified
        </span>
      </div>
    </div>
  </motion.div>
);

export default Home;
