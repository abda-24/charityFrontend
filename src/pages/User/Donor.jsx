import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import campaignService from '../../services/campaign.service';
import donationService from '../../services/donation.service';
import notify from '../../utils/notify';
import { useAuth } from '../../hooks/useAuth';

const PRESET_AMOUNTS = [50, 100, 250, 500, 1000];

const Donor = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  useEffect(() => {
    campaignService
      .getAll()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        // Volunteer-typed entries belong on the Volunteering page, not here.
        setCampaigns(list.filter((c) => c.type === 0 || c.type == null));
      })
      .catch(() => {
        notify.error('فشل جلب الحملات');
        setCampaigns([]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-6 md:p-8">
        <div className="h-9 w-48 bg-surface-container animate-pulse rounded-xl mb-2" />
        <div className="h-5 w-72 bg-surface-container animate-pulse rounded-xl mb-10" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-surface rounded-2xl overflow-hidden border border-outline-variant/10 animate-pulse">
              <div className="h-48 bg-surface-container" />
              <div className="p-6 space-y-3">
                <div className="h-5 bg-surface-container rounded-lg" />
                <div className="h-4 bg-surface-container rounded-lg w-3/4" />
                <div className="h-3 bg-surface-container rounded-full mt-4" />
                <div className="h-11 bg-surface-container rounded-xl mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-on-surface mb-2" style={{ fontFamily: 'Cairo' }}>
          حملات التبرع
        </h1>
        <p className="text-on-surface-variant text-lg">ساهم معنا في رسم البسمة وتغيير الحياة.</p>
      </div>

      {campaigns.length === 0 ? (
        <div className="bg-surface rounded-3xl border border-outline-variant/10 p-16 text-center shadow-sm">
          <div className="w-24 h-24 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <span className="material-symbols-outlined text-primary text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              volunteer_activism
            </span>
          </div>
          <h3 className="text-2xl font-bold text-on-surface mb-3" style={{ fontFamily: 'Cairo' }}>
            لا توجد حملات متاحة حالياً
          </h3>
          <p className="text-on-surface-variant text-lg">سيتم إضافة حملات جديدة قريباً. ترقّب الإعلانات!</p>
        </div>
      ) : (
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }}
        >
          {campaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} onDonate={() => setSelectedCampaign(campaign)} />
          ))}
        </motion.div>
      )}

      <AnimatePresence>
        {selectedCampaign && (
          <DonationModal
            campaign={selectedCampaign}
            onClose={() => setSelectedCampaign(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── Campaign Card ── */
const CampaignCard = ({ campaign, onDonate }) => {
  const raised = campaign.raisedAmount ?? campaign.raised ?? 0;
  const target = campaign.targetAmount ?? campaign.target ?? 1;
  const percentage = Math.min((raised / target) * 100, 100);
  const image = campaign.coverImageUrl ?? campaign.imageUrl ?? campaign.image;

  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 22 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }}
      className="bg-surface rounded-2xl overflow-hidden shadow-sm border border-outline-variant/10 group hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 flex flex-col"
    >
      <div className="relative h-48 overflow-hidden shrink-0">
        {image ? (
          <img
            src={image}
            alt={campaign.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div className="w-full h-full bg-primary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              volunteer_activism
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        {campaign.category && (
          <span className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary">
            {campaign.category}
          </span>
        )}
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-bold text-on-surface text-lg mb-4 line-clamp-2" style={{ fontFamily: 'Cairo' }}>
          {campaign.title}
        </h3>

        <div className="mb-5 flex-1">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-on-surface-variant">{raised.toLocaleString('ar-EG')} ج.م</span>
            <span className="text-primary font-bold">{Math.round(percentage)}%</span>
          </div>
          <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{
                width: `${percentage}%`,
                background: percentage >= 80 ? '#ef4444' : percentage >= 50 ? '#f59e0b' : '#4f378a',
              }}
            />
          </div>
          <div className="text-right mt-2 text-xs text-on-surface-variant">
            المستهدف: {target.toLocaleString('ar-EG')} ج.م
          </div>
        </div>

        <button
          onClick={onDonate}
          className="w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 shadow-sm hover:shadow-md active:scale-95"
        >
          <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
          تبرع الآن
        </button>
      </div>
    </motion.div>
  );
};

/* ── Donation Modal ── */
const DonationModal = ({ campaign, onClose }) => {
  const { user } = useAuth();
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [donorName, setDonorName] = useState(user?.fullName ?? user?.name ?? '');
  const [donorEmail, setDonorEmail] = useState(user?.email ?? '');
  const [donorPhone, setDonorPhone] = useState(user?.phoneNumber ?? '');
  const [loading, setLoading] = useState(false);

  const handlePreset = (val) => setAmount(String(val));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      notify.error('يرجى إدخال مبلغ صحيح');
      return;
    }
    if (!isAnonymous && !donorName.trim()) {
      notify.error('يرجى إدخال اسمك');
      return;
    }

    setLoading(true);
    try {
      await donationService.create({
        campaignId: campaign.id,
        amount: numAmount,
        message: message.trim() || '',
        isAnonymous,
        donorName: isAnonymous ? 'فاعل خير' : donorName.trim(),
        donorEmail: donorEmail.trim(),
        donorPhone: donorPhone.trim(),
      });
      notify.success(`شكراً لك! تم التبرع بمبلغ ${numAmount.toLocaleString('ar-EG')} ج.م لـ "${campaign.title}"`);
      onClose();
    } catch (err) {
      const msg = err?.response?.data?.message ?? err?.response?.data ?? 'فشل إتمام التبرع، يرجى المحاولة مجدداً';
      notify.error(typeof msg === 'string' ? msg : 'فشل إتمام التبرع، يرجى المحاولة مجدداً');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-black/70 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-surface w-full md:max-w-lg max-h-[95vh] overflow-y-auto md:rounded-3xl rounded-t-3xl shadow-2xl relative"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-primary/5 p-6 border-b border-outline-variant/20 flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold text-primary mb-1" style={{ fontFamily: 'Cairo' }}>تبرع الآن</h3>
            <p className="text-sm text-on-surface-variant">
              لحملة: <span className="font-bold text-on-surface">{campaign.title}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Amount presets */}
          <div>
            <label className="text-sm font-bold text-on-surface block mb-3">المبلغ (جنيه مصري)</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {PRESET_AMOUNTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handlePreset(p)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                    amount === String(p)
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface border-outline-variant hover:border-primary hover:text-primary'
                  }`}
                >
                  {p.toLocaleString('ar-EG')}
                </button>
              ))}
            </div>
            <div className="relative">
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-primary">
                <span className="material-symbols-outlined text-base">payments</span>
              </span>
              <input
                type="number"
                min="1"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-surface-container-lowest border-2 border-outline-variant/50 rounded-xl py-3.5 pr-11 pl-4 focus:border-primary outline-none transition-colors font-bold text-lg"
                placeholder="أو أدخل مبلغاً مخصصاً"
              />
            </div>
          </div>

          {/* Anonymous toggle */}
          <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-xl border border-outline-variant/20">
            <div>
              <p className="font-bold text-on-surface text-sm">التبرع بشكل مجهول</p>
              <p className="text-xs text-on-surface-variant mt-0.5">لن يظهر اسمك في قائمة المتبرعين</p>
            </div>
            <button
              type="button"
              onClick={() => setIsAnonymous((v) => !v)}
              className={`w-12 h-6 rounded-full transition-colors duration-200 flex items-center px-1 ${isAnonymous ? 'bg-primary' : 'bg-surface-container-high'}`}
            >
              <span
                className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${isAnonymous ? 'translate-x-0' : 'translate-x-6'}`}
                style={{ transform: isAnonymous ? 'translateX(1.5rem)' : 'translateX(0)' }}
              />
            </button>
          </div>

          {/* Donor info */}
          {!isAnonymous && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-3"
            >
              <div>
                <label className="text-sm font-bold text-on-surface block mb-1.5">الاسم الكامل *</label>
                <input
                  type="text"
                  required={!isAnonymous}
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-3 px-4 focus:border-primary outline-none transition-colors"
                  placeholder="اسمك الكامل"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-on-surface block mb-1.5">البريد الإلكتروني</label>
                <input
                  type="email"
                  value={donorEmail}
                  onChange={(e) => setDonorEmail(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-3 px-4 focus:border-primary outline-none transition-colors"
                  placeholder="example@email.com"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-on-surface block mb-1.5">رقم الموبايل</label>
                <input
                  type="tel"
                  value={donorPhone}
                  onChange={(e) => setDonorPhone(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-3 px-4 focus:border-primary outline-none transition-colors"
                  placeholder="+20 1X XXX XXXXX"
                  dir="ltr"
                />
              </div>
            </motion.div>
          )}

          {/* Message */}
          <div>
            <label className="text-sm font-bold text-on-surface block mb-1.5">رسالة (اختياري)</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-3 px-4 focus:border-primary outline-none transition-colors resize-none"
              placeholder="شارك كلمة دعم وتشجيع..."
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary/90 active:scale-[0.98] transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
            )}
            {loading ? 'جاري المعالجة...' : `تبرع بـ ${Number(amount || 0).toLocaleString('ar-EG')} ج.م`}
          </button>

          <p className="text-center text-xs text-on-surface-variant flex items-center justify-center gap-1">
            <span className="material-symbols-outlined text-sm">lock</span>
            جميع المعاملات مشفرة وآمنة
          </p>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default Donor;
