import { motion } from 'framer-motion';
import { Heart, Target } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '../ui';
import { num, percent, formatAmount } from '../../utils/parse';

const FALLBACK_IMAGE =
  'https://placehold.co/600x400/4f378a/ffffff?text=%D8%AD%D9%85%D9%84%D8%A9+%D8%AE%D9%8A%D8%B1%D9%8A%D8%A9';

const CampaignCard = ({ campaign, onDonate }) => {
  const { t } = useTranslation();

  const title = campaign.title ?? campaign.name ?? t('campaignCard.defaultTitle');
  const description =
    campaign.description ?? campaign.summary ?? t('campaignCard.defaultDesc');
  const category = campaign.category ?? campaign.type ?? t('campaignCard.defaultCategory');
  const image =
    campaign.imageUrl ??
    campaign.coverImageUrl ??
    campaign.coverImage ??
    campaign.image ??
    FALLBACK_IMAGE;

  const target = num(campaign.targetAmount, campaign.goalAmount);
  const raised = num(
    campaign.collectedAmount,
    campaign.raisedAmount,
    campaign.currentAmount,
  );
  const progress =
    num(campaign.progressPercentage) ?? percent(raised, target);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45 }}
      className="group bg-surface rounded-3xl overflow-hidden border border-outline-variant/30 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col text-start"
    >
      <div className="relative h-56 overflow-hidden">
        <img
          src={image}
          alt={title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-on-background/50 to-transparent" />
        <span className="absolute top-4 end-4">
          <Badge variant="info" className="shadow-sm backdrop-blur-sm">
            {category}
          </Badge>
        </span>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 line-clamp-1">
          {title}
        </h3>
        <p className="text-body-md text-on-surface-variant mb-5 line-clamp-2 flex-1">
          {description}
        </p>

        <div className="mb-5">
          <div className="flex justify-between items-center text-sm font-semibold mb-2">
            <span className="flex items-center gap-1 text-on-surface-variant">
              <Target className="w-4 h-4" />
              {target !== undefined
                ? `${formatAmount(target)} ${t('campaignCard.currency')}`
                : t('home.campaigns.urgencyOngoing')}
            </span>
            <span className="text-primary">{progress}%</span>
          </div>
          <div className="w-full bg-surface-variant rounded-full h-2.5 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${progress}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-l from-primary to-primary-container"
            />
          </div>
          {raised !== undefined && (
            <p className="text-xs text-on-surface-variant mt-2">
              {t('campaignCard.collected', { amount: formatAmount(raised) })}
            </p>
          )}
        </div>

        <button
          onClick={() => onDonate?.(campaign)}
          className="w-full bg-primary text-on-primary py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary-container transition-colors shadow-sm hover:shadow-md active:scale-[0.98]"
        >
          <Heart className="w-5 h-5" />
          {t('campaignCard.donate')}
        </button>
      </div>
    </motion.article>
  );
};

export default CampaignCard;
