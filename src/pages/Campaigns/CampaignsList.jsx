import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import campaignService from '../../services/campaign.service';
import { useAuth } from '../../hooks/useAuth';
import { campaignDetailPath, PATHS } from '../../constants/routes';
import { useDebounce } from '../../hooks/useDebounce';

const CampaignsList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useTranslation();

  const CATEGORIES = [
    t('campaigns.categories.all'),
    t('campaigns.categories.relief'),
    t('campaigns.categories.health'),
    t('campaigns.categories.education'),
    t('campaigns.categories.development'),
    t('campaigns.categories.environment'),
    t('campaigns.categories.orphans'),
    t('campaigns.categories.general'),
  ];

  const FALLBACK = [
    { id: 1, title: t('home.fallbackCampaigns.0.title'), description: t('home.fallbackCampaigns.0.description'), targetAmount: 100000, progressPercentage: 75, category: t('campaigns.categories.orphans'), imageUrl: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=700&h=480&fit=crop&q=85' },
    { id: 2, title: t('home.fallbackCampaigns.1.title'), description: t('home.fallbackCampaigns.1.description'), targetAmount: 50000, progressPercentage: 40, category: t('campaigns.categories.health'), imageUrl: 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=700&h=480&fit=crop&q=85' },
    { id: 3, title: t('home.fallbackCampaigns.2.title'), description: t('home.fallbackCampaigns.2.description'), targetAmount: 200000, progressPercentage: 90, category: t('campaigns.categories.development'), imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&h=480&fit=crop&q=85' },
    { id: 4, title: t('campaignCard.defaultTitle'), description: t('campaigns.listSubheading'), targetAmount: 80000, progressPercentage: 55, category: t('campaigns.categories.environment'), imageUrl: 'https://images.unsplash.com/photo-1541544537156-7627a7a4aa1c?w=700&h=480&fit=crop&q=85' },
    { id: 5, title: t('campaignCard.defaultTitle'), description: t('campaigns.listSubheading'), targetAmount: 30000, progressPercentage: 25, category: t('campaigns.categories.education'), imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=700&h=480&fit=crop&q=85' },
    { id: 6, title: t('campaignCard.defaultTitle'), description: t('campaigns.listSubheading'), targetAmount: 150000, progressPercentage: 60, category: t('campaigns.categories.relief'), imageUrl: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=700&h=480&fit=crop&q=85' },
  ];

  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);
  const debouncedSearch = useDebounce(searchInput, 350);

  const fetchAll = useCallback(() => {
    setLoading(true);
    campaignService
      .getAll()
      .then((data) => setCampaigns(Array.isArray(data) && data.length > 0 ? data : FALLBACK))
      .catch(() => setCampaigns(FALLBACK))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  useEffect(() => {
    if (!debouncedSearch.trim()) { fetchAll(); return; }
    setLoading(true);
    campaignService
      .search(debouncedSearch.trim())
      .then((data) => setCampaigns(Array.isArray(data) ? data : []))
      .catch(() => setCampaigns([]))
      .finally(() => setLoading(false));
  }, [debouncedSearch, fetchAll]);

  const allLabel = CATEGORIES[0];
  const displayed = activeCategory === allLabel
    ? campaigns
    : campaigns.filter((c) => c.category === activeCategory);

  const handleCardClick = (id) => navigate(campaignDetailPath(id));
  const handleDonate = (e, id) => {
    e.stopPropagation();
    if (!user) { navigate(PATHS.LOGIN); return; }
    navigate(campaignDetailPath(id), { state: { openDonate: true } });
  };

  return (
    <div className="min-h-screen bg-surface">
      {/* Page header */}
      <div className="bg-gradient-to-br from-[#1a0a3a] via-primary to-[#6750a4] text-white py-20 px-5 md:px-16 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 end-0 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute bottom-0 start-0 w-72 h-72 rounded-full bg-violet-600/20 blur-3xl" />
        </div>
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 bg-white/15 border border-white/20 text-white/90 px-4 py-1.5 rounded-full text-sm font-bold mb-5">
              <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
              {t('campaigns.urgentNow')}
            </span>
            <h1 className="text-4xl md:text-6xl font-bold mb-4" style={{ fontFamily: 'Cairo' }}>
              {t('campaigns.listHeading')}
            </h1>
            <p className="text-white/75 text-lg max-w-xl">
              {t('campaigns.listSubheading')}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 md:px-16 py-12">
        {/* Search + Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute end-4 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('campaigns.search')}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-2xl py-3.5 pe-12 ps-5 focus:border-primary focus:outline-none transition-colors"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput('')}
                className="absolute start-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2.5 rounded-xl text-sm font-bold border transition-all duration-200 whitespace-nowrap ${
                  activeCategory === cat
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-surface border-outline-variant hover:border-primary hover:text-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Count */}
        {!loading && (
          <p className="text-on-surface-variant text-sm mb-6">
            {displayed.length > 0
              ? t('campaigns.resultCount', { count: displayed.length })
              : t('campaigns.noResults')}
            {activeCategory !== allLabel ? ` ${t('campaigns.inCategory', { category: activeCategory })}` : ''}
            {debouncedSearch ? ` ${t('campaigns.forQuery', { query: debouncedSearch })}` : ''}
          </p>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-surface rounded-3xl overflow-hidden border border-outline-variant/10 animate-pulse">
                <div className="h-52 bg-surface-container" />
                <div className="p-6 space-y-3">
                  <div className="h-5 bg-surface-container rounded-lg w-3/4" />
                  <div className="h-4 bg-surface-container rounded-lg" />
                  <div className="h-4 bg-surface-container rounded-lg w-2/3" />
                  <div className="h-2.5 bg-surface-container rounded-full mt-4" />
                  <div className="h-11 bg-surface-container rounded-2xl mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div className="py-24 text-center">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-primary text-5xl">search_off</span>
            </div>
            <h3 className="text-2xl font-bold text-on-surface mb-3" style={{ fontFamily: 'Cairo' }}>
              {t('campaigns.noCampaigns')}
            </h3>
            <p className="text-on-surface-variant mb-6">{t('campaigns.tryDifferent')}</p>
            <button
              onClick={() => { setSearchInput(''); setActiveCategory(allLabel); }}
              className="px-8 py-3 bg-primary text-white rounded-full font-bold hover:bg-primary/90 transition-colors"
            >
              {t('campaigns.showAll')}
            </button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory + debouncedSearch}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
              initial="hidden"
              animate="visible"
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }}
            >
              {displayed.map((campaign) => (
                <CampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  onCardClick={() => handleCardClick(campaign.id)}
                  onDonate={(e) => handleDonate(e, campaign.id)}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

/* ── Campaign Card ── */
const CampaignCard = ({ campaign, onCardClick, onDonate }) => {
  const { t } = useTranslation();
  const progress = Math.min(campaign.progressPercentage ?? 0, 100);
  const img = campaign.imageUrl ?? campaign.coverImageUrl;
  const urgency = progress >= 80
    ? t('home.campaigns.urgencyNear')
    : progress >= 50
    ? t('home.campaigns.urgencyOngoing')
    : t('home.campaigns.urgencyNeeded');
  const urgencyColor = progress >= 80
    ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
    : progress >= 50
    ? 'text-amber-700 bg-amber-50 border-amber-200'
    : 'text-red-700 bg-red-50 border-red-200';

  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 22 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }}
      onClick={onCardClick}
      className="group bg-surface rounded-3xl overflow-hidden border border-outline-variant/15 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col"
    >
      <div className="relative h-52 overflow-hidden shrink-0">
        {img ? (
          <img
            src={img}
            alt={campaign.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div className="w-full h-full bg-primary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <span className="absolute top-4 end-4 bg-white/95 backdrop-blur-sm text-primary px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">
          {campaign.category || t('campaigns.categories.general')}
        </span>
        <span className={`absolute top-4 start-4 px-3 py-1.5 rounded-full text-xs font-bold border ${urgencyColor}`}>
          {urgency}
        </span>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h3 className="text-lg font-bold text-on-surface mb-2 line-clamp-1" style={{ fontFamily: 'Cairo' }}>
          {campaign.title}
        </h3>
        <p className="text-sm text-on-surface-variant leading-relaxed mb-5 flex-1 line-clamp-2">
          {campaign.description}
        </p>

        <div className="mb-5">
          <div className="flex justify-between text-xs mb-2">
            <span className="text-on-surface-variant">
              {t('campaigns.detail.goal')}: {(campaign.targetAmount ?? 0).toLocaleString()} {t('campaigns.currency')}
            </span>
            <span className="text-primary font-bold">{progress}%</span>
          </div>
          <div className="w-full bg-surface-variant rounded-full h-2 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-l from-primary to-[#6750a4]"
              initial={{ width: 0 }}
              whileInView={{ width: `${progress}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>

        <button
          onClick={onDonate}
          className="w-full bg-gradient-to-l from-primary to-[#6750a4] text-white py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow active:scale-95 duration-200"
        >
          <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
          {t('campaigns.donate')}
        </button>
      </div>
    </motion.div>
  );
};

export default CampaignsList;
