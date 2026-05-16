import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import campaignService from '../../services/campaign.service';
import donationService from '../../services/donation.service';
import { useAuth } from '../../hooks/useAuth';
import { PATHS } from '../../constants/routes';
import notify from '../../utils/notify';

const PRESET_AMOUNTS = [50, 100, 250, 500, 1000];

const CampaignDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { t } = useTranslation();

  const [campaign, setCampaign] = useState(null);
  const [comments, setComments] = useState([]);
  const [donationHistory, setDonationHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [donateOpen, setDonateOpen] = useState(location.state?.openDonate ?? false);
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);

    Promise.all([
      campaignService.getById(id),
      campaignService.getComments(id).catch(() => []),
      campaignService.getDonationHistory(id).catch(() => []),
    ])
      .then(([camp, comms, hist]) => {
        setCampaign(camp);
        setComments(Array.isArray(comms) ? comms : []);
        setDonationHistory(Array.isArray(hist) ? hist : []);
      })
      .catch((err) => {
        setError(err?.response?.status === 404
          ? t('campaigns.detail.notFound')
          : t('campaigns.detail.loadError'));
      })
      .finally(() => setLoading(false));
  }, [id, t]);

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!user) { navigate(PATHS.LOGIN); return; }
    if (!commentText.trim()) return;
    setCommentLoading(true);
    try {
      await campaignService.postComment(id, { content: commentText.trim() });
      setComments((prev) => [
        {
          id: Date.now(),
          content: commentText.trim(),
          authorName: user.fullName ?? user.name ?? t('common.user'),
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setCommentText('');
    } catch {
      notify.error(t('common.error'));
    } finally {
      setCommentLoading(false);
    }
  };

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="min-h-screen bg-surface">
        <div className="h-80 bg-surface-container animate-pulse" />
        <div className="max-w-4xl mx-auto px-5 md:px-16 py-12 space-y-6">
          <div className="h-8 bg-surface-container animate-pulse rounded-xl w-2/3" />
          <div className="h-5 bg-surface-container animate-pulse rounded-xl" />
          <div className="h-5 bg-surface-container animate-pulse rounded-xl w-4/5" />
          <div className="h-3 bg-surface-container animate-pulse rounded-full mt-8" />
          <div className="h-14 bg-surface-container animate-pulse rounded-2xl mt-4" />
        </div>
      </div>
    );
  }

  /* ── Error ── */
  if (error) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center px-5">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 rounded-full bg-error/10 flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-error text-5xl">error</span>
          </div>
          <h2 className="text-2xl font-bold text-on-surface mb-3" style={{ fontFamily: 'Cairo' }}>{error}</h2>
          <div className="flex gap-3 justify-center mt-6">
            <button onClick={() => navigate(-1)} className="px-6 py-3 border border-outline-variant rounded-full font-bold hover:bg-surface-container transition-colors">
              {t('common.back')}
            </button>
            <button onClick={() => navigate(PATHS.CAMPAIGNS)} className="px-6 py-3 bg-primary text-white rounded-full font-bold hover:bg-primary/90 transition-colors">
              {t('campaigns.listHeading')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!campaign) return null;

  const progress = Math.min(campaign.progressPercentage ?? 0, 100);
  const img = campaign.imageUrl ?? campaign.coverImageUrl;

  return (
    <div className="min-h-screen bg-surface">
      {/* Hero image */}
      <div className="relative h-72 md:h-96 overflow-hidden">
        {img ? (
          <img src={img} alt={campaign.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-primary/15 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-8xl" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0810]/90 via-[#0a0810]/30 to-transparent" />

        <button
          onClick={() => navigate(-1)}
          className="absolute top-6 end-6 flex items-center gap-2 bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm px-4 py-2 rounded-full font-bold transition-colors text-sm"
        >
          <span className="material-symbols-outlined text-base">arrow_forward</span>
          {t('common.back')}
        </button>

        {campaign.category && (
          <span className="absolute top-6 start-6 bg-white/90 text-primary px-4 py-1.5 rounded-full text-sm font-bold">
            {campaign.category}
          </span>
        )}

        <div className="absolute bottom-8 end-6 start-6 text-white">
          <h1 className="text-3xl md:text-4xl font-bold drop-shadow-lg" style={{ fontFamily: 'Cairo' }}>
            {campaign.title}
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-5 md:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {campaign.description && (
              <section>
                <h2 className="text-xl font-bold text-on-surface mb-4" style={{ fontFamily: 'Cairo' }}>
                  {t('campaigns.detail.about')}
                </h2>
                <div className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/10">
                  <p className="text-on-surface-variant leading-8">{campaign.description}</p>
                </div>
              </section>
            )}

            {/* Comments */}
            <section>
              <h2 className="text-xl font-bold text-on-surface mb-5" style={{ fontFamily: 'Cairo' }}>
                {t('campaigns.detail.comments')}
                {comments.length > 0 && (
                  <span className="text-on-surface-variant font-normal text-base ms-2">({comments.length})</span>
                )}
              </h2>

              {user ? (
                <form onSubmit={handlePostComment} className="mb-6 flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm shrink-0">
                    {(user.fullName ?? user.name ?? 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder={t('campaigns.detail.commentPlaceholder')}
                      rows={2}
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-3 px-4 focus:border-primary outline-none transition-colors resize-none text-sm mb-2"
                    />
                    <button
                      type="submit"
                      disabled={commentLoading || !commentText.trim()}
                      className="px-5 py-2 bg-primary text-white rounded-xl text-sm font-bold disabled:opacity-50 hover:bg-primary/90 active:scale-95 transition-all"
                    >
                      {commentLoading ? t('campaigns.detail.sendingComment') : t('campaigns.detail.sendComment')}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mb-6 bg-surface-container-low rounded-xl p-4 text-center">
                  <p className="text-on-surface-variant text-sm mb-2">{t('campaigns.detail.loginToComment')}</p>
                  <button onClick={() => navigate(PATHS.LOGIN)} className="text-primary font-bold text-sm hover:underline">
                    {t('common.login')}
                  </button>
                </div>
              )}

              {comments.length === 0 ? (
                <div className="text-center py-12 text-on-surface-variant">
                  <span className="material-symbols-outlined text-4xl mb-3 block opacity-40">chat_bubble</span>
                  <p>{t('campaigns.detail.noComments')}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {comments.map((c, i) => (
                    <motion.div
                      key={c.id ?? i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.05 }}
                      className="flex gap-3"
                    >
                      <div className="w-9 h-9 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                        {(c.authorName ?? c.userName ?? 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 bg-surface-container-low rounded-xl px-4 py-3 border border-outline-variant/10">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-on-surface text-sm">
                            {c.authorName ?? c.userName ?? t('campaigns.detail.volunteerFallback')}
                          </span>
                          {c.createdAt && (
                            <span className="text-xs text-on-surface-variant">
                              {new Date(c.createdAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        <p className="text-on-surface-variant text-sm leading-relaxed">{c.content ?? c.text}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </section>

            {/* Donation history */}
            {donationHistory.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-on-surface mb-4" style={{ fontFamily: 'Cairo' }}>
                  {t('campaigns.detail.donationHistory')}
                  <span className="text-on-surface-variant font-normal text-base ms-2">({donationHistory.length})</span>
                </h2>
                <div className="bg-surface rounded-2xl border border-outline-variant/10 overflow-hidden">
                  {donationHistory.slice(0, 10).map((d, i) => (
                    <div key={d.id ?? i} className={`flex items-center gap-4 px-5 py-4 ${i < donationHistory.length - 1 ? 'border-b border-outline-variant/10' : ''}`}>
                      <div className="w-9 h-9 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-emerald-600 text-base" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-on-surface text-sm">
                          {d.isAnonymous ? t('campaigns.detail.anonymous') : (d.donorName ?? d.userName ?? t('campaigns.detail.donorFallback'))}
                        </p>
                        {d.message && <p className="text-xs text-on-surface-variant line-clamp-1 mt-0.5">"{d.message}"</p>}
                      </div>
                      <div className="text-end shrink-0">
                        <p className="font-bold text-primary text-sm">{(d.amount ?? 0).toLocaleString()} {t('campaigns.currency')}</p>
                        {d.createdAt && <p className="text-xs text-on-surface-variant mt-0.5">{new Date(d.createdAt).toLocaleDateString()}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sticky donation card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-surface rounded-3xl border border-outline-variant/20 shadow-xl p-6 space-y-5">
              <div>
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-3xl font-bold text-primary" style={{ fontFamily: 'Cairo' }}>{progress}%</span>
                  <span className="text-xs text-on-surface-variant">{t('campaigns.detail.completed')}</span>
                </div>
                <div className="w-full bg-surface-container-high h-3 rounded-full overflow-hidden mb-3">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-l from-primary to-[#6750a4]"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
                <div className="flex justify-between text-xs text-on-surface-variant">
                  <span>
                    {t('campaigns.detail.goal')}: {(campaign.targetAmount ?? 0).toLocaleString()} {t('campaigns.currency')}
                  </span>
                  {campaign.donorCount != null && (
                    <span>{t('campaigns.detail.donorsCount', { count: campaign.donorCount })}</span>
                  )}
                </div>
              </div>

              <motion.button
                onClick={() => user ? setDonateOpen(true) : navigate(PATHS.LOGIN)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="w-full bg-gradient-to-l from-primary to-[#6750a4] text-white py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2.5 shadow-xl shadow-primary/30 transition-shadow"
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
                {user ? t('campaigns.detail.donate') : t('campaigns.detail.loginToDonate')}
              </motion.button>

              {!user && (
                <p className="text-center text-xs text-on-surface-variant">
                  {t('campaigns.detail.noAccount')}{' '}
                  <button onClick={() => navigate(PATHS.LOGIN)} className="text-primary font-bold hover:underline">
                    {t('campaigns.detail.registerFree')}
                  </button>
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-outline-variant/15">
                {campaign.donorCount != null && (
                  <div className="text-center p-3 bg-surface-container-low rounded-xl">
                    <p className="text-xl font-bold text-on-surface" style={{ fontFamily: 'Cairo' }}>{campaign.donorCount}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">{t('campaigns.detail.donors')}</p>
                  </div>
                )}
                {campaign.daysLeft != null && (
                  <div className="text-center p-3 bg-surface-container-low rounded-xl">
                    <p className="text-xl font-bold text-on-surface" style={{ fontFamily: 'Cairo' }}>{campaign.daysLeft}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">{t('campaigns.detail.daysLeft')}</p>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  notify.success(t('campaigns.detail.shareCopied'));
                }}
                className="w-full flex items-center justify-center gap-2 border border-outline-variant py-3 rounded-xl text-sm font-bold hover:bg-surface-container-low transition-colors"
              >
                <span className="material-symbols-outlined text-base">share</span>
                {t('campaigns.detail.shareBtn')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Donation Modal */}
      <AnimatePresence>
        {donateOpen && (
          <DonationModal
            campaign={campaign}
            onClose={() => setDonateOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── Donation Modal ── */
const DonationModal = ({ campaign, onClose }) => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [donorName, setDonorName] = useState(user?.fullName ?? user?.name ?? '');
  const [donorEmail, setDonorEmail] = useState(user?.email ?? '');
  const [donorPhone, setDonorPhone] = useState(user?.phoneNumber ?? '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) { notify.error(t('campaigns.detail.amountInvalid')); return; }
    if (!isAnonymous && !donorName.trim()) { notify.error(t('campaigns.detail.nameRequired')); return; }

    setLoading(true);
    try {
      await donationService.create({
        campaignId: campaign.id,
        amount: numAmount,
        message: message.trim(),
        isAnonymous,
        donorName: isAnonymous ? t('campaigns.detail.anonymous') : donorName.trim(),
        donorEmail: donorEmail.trim(),
        donorPhone: donorPhone.trim(),
      });
      notify.success(t('campaigns.detail.donationSuccess', {
        amount: numAmount.toLocaleString(),
        campaign: campaign.title,
      }));
      onClose();
    } catch (err) {
      const msg = err?.response?.data?.message ?? t('campaigns.detail.donationFailed');
      notify.error(typeof msg === 'string' ? msg : t('campaigns.detail.donationFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-black/70 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-surface w-full md:max-w-lg max-h-[95vh] overflow-y-auto md:rounded-3xl rounded-t-3xl shadow-2xl"
        initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-primary/5 p-6 border-b border-outline-variant/20 flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold text-primary mb-1" style={{ fontFamily: 'Cairo' }}>
              {t('campaigns.detail.donateTitle')}
            </h3>
            <p className="text-sm text-on-surface-variant">
              {t('campaigns.detail.forCampaign')}: <span className="font-bold text-on-surface">{campaign.title}</span>
            </p>
          </div>
          <button type="button" onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="text-sm font-bold text-on-surface block mb-3">{t('campaigns.detail.amountLabel')}</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {PRESET_AMOUNTS.map((p) => (
                <button key={p} type="button" onClick={() => setAmount(String(p))}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${amount === String(p) ? 'bg-primary text-white border-primary' : 'border-outline-variant hover:border-primary hover:text-primary'}`}>
                  {p.toLocaleString()}
                </button>
              ))}
            </div>
            <div className="relative">
              <span className="absolute end-4 top-1/2 -translate-y-1/2">
                <span className="material-symbols-outlined text-primary text-base">payments</span>
              </span>
              <input type="number" min="1" required value={amount} onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-surface-container-lowest border-2 border-outline-variant/50 rounded-xl py-3.5 pe-11 ps-4 focus:border-primary outline-none transition-colors font-bold text-lg"
                placeholder={t('campaigns.detail.customAmount')} />
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-xl border border-outline-variant/20">
            <div>
              <p className="font-bold text-on-surface text-sm">{t('campaigns.detail.anonymousToggle')}</p>
              <p className="text-xs text-on-surface-variant mt-0.5">{t('campaigns.detail.anonymousNote')}</p>
            </div>
            <button type="button" onClick={() => setIsAnonymous((v) => !v)}
              className={`w-12 h-6 rounded-full transition-colors duration-200 flex items-center px-1 ${isAnonymous ? 'bg-primary' : 'bg-surface-container-high'}`}>
              <span className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${isAnonymous ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          {!isAnonymous && (
            <div className="space-y-3">
              <div>
                <label className="text-sm font-bold text-on-surface block mb-1.5">{t('campaigns.detail.fullNameLabel')}</label>
                <input type="text" required={!isAnonymous} value={donorName} onChange={(e) => setDonorName(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-3 px-4 focus:border-primary outline-none transition-colors"
                  placeholder={t('campaigns.detail.fullNamePlaceholder')} />
              </div>
              <div>
                <label className="text-sm font-bold text-on-surface block mb-1.5">{t('campaigns.detail.emailLabel')}</label>
                <input type="email" value={donorEmail} onChange={(e) => setDonorEmail(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-3 px-4 focus:border-primary outline-none transition-colors"
                  placeholder="example@email.com" dir="ltr" />
              </div>
              <div>
                <label className="text-sm font-bold text-on-surface block mb-1.5">{t('campaigns.detail.phoneLabel')}</label>
                <input type="tel" value={donorPhone} onChange={(e) => setDonorPhone(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-3 px-4 focus:border-primary outline-none transition-colors"
                  placeholder="+20 1X XXX XXXXX" dir="ltr" />
              </div>
            </div>
          )}

          <div>
            <label className="text-sm font-bold text-on-surface block mb-1.5">{t('campaigns.detail.messageLabel')}</label>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={2}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-3 px-4 focus:border-primary outline-none transition-colors resize-none"
              placeholder={t('campaigns.detail.messagePlaceholder')} />
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-gradient-to-l from-primary to-[#6750a4] text-white py-4 rounded-2xl font-bold text-lg hover:opacity-90 active:scale-[0.98] transition-all shadow-xl flex items-center justify-center gap-3 disabled:opacity-70">
            {loading
              ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              : <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>}
            {loading
              ? t('campaigns.detail.processingDonation')
              : t('campaigns.detail.donateAmountBtn', { amount: Number(amount || 0).toLocaleString() })}
          </button>

          <p className="text-center text-xs text-on-surface-variant flex items-center justify-center gap-1">
            <span className="material-symbols-outlined text-sm">lock</span>
            {t('campaigns.detail.securePayment')}
          </p>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default CampaignDetail;
