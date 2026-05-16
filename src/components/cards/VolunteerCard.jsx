import { motion } from 'framer-motion';
import {
  MapPin,
  CalendarDays,
  Clock,
  Users,
  ArrowLeft,
  Check,
  X,
  Loader2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '../ui';
import { num, formatDate, hoursBetween } from '../../utils/parse';

const FALLBACK_IMAGE =
  'https://placehold.co/600x400/63597c/ffffff?text=%D9%81%D8%B1%D8%B5%D8%A9+%D8%AA%D8%B7%D9%88%D8%B9';

const isOpen = (status) =>
  String(status ?? '').toLowerCase().replace(/[\s_-]/g, '') === 'open';

const VolunteerCard = ({ opportunity, onOpen, onApply, onCancel, applied, busy }) => {
  const { t } = useTranslation();

  const title = opportunity.title ?? t('volunteerCard.defaultTitle');
  const joined = num(opportunity.joinedVolunteers, opportunity.currentVolunteers) ?? 0;
  const required = num(opportunity.requiredVolunteers, opportunity.capacity);
  const seats = required !== undefined ? Math.max(0, required - joined) : null;
  const hours = hoursBetween(opportunity.startDate, opportunity.endDate);
  const open = isOpen(opportunity.status);

  const handle = (e, fn) => {
    e.stopPropagation();
    fn?.(opportunity);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45 }}
      onClick={() => onOpen?.(opportunity)}
      className="group bg-surface rounded-3xl overflow-hidden border border-outline-variant/30 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col text-start"
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={opportunity.coverImageUrl ?? opportunity.imageUrl ?? FALLBACK_IMAGE}
          alt={title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-on-background/55 to-transparent" />
        <span className="absolute top-4 end-4">
          <Badge variant={open ? 'success' : 'neutral'} className="shadow-sm">
            {open ? t('volunteerCard.open') : t('volunteerCard.closed')}
          </Badge>
        </span>
        {applied && (
          <span className="absolute top-4 start-4">
            <Badge variant="info" icon={Check} className="shadow-sm">
              {t('volunteerCard.applied')}
            </Badge>
          </span>
        )}
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4 line-clamp-1">
          {title}
        </h3>

        <ul className="space-y-2.5 mb-6 text-body-md text-on-surface-variant flex-1">
          <li className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-secondary shrink-0" />
            <span className="line-clamp-1">
              {opportunity.location ?? t('volunteerCard.locationUnknown')}
            </span>
          </li>
          <li className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-secondary shrink-0" />
            {formatDate(opportunity.startDate) ?? t('volunteerCard.dateUnknown')}
          </li>
          <li className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-secondary shrink-0" />
            {hours !== null
              ? t('volunteerCard.hours', { count: hours })
              : t('volunteerCard.durationUnknown')}
          </li>
          <li className="flex items-center gap-2">
            <Users className="w-4 h-4 text-secondary shrink-0" />
            {seats !== null
              ? t('volunteerCard.seatsAvailable', { count: seats })
              : t('volunteerCard.volunteersRegistered', { count: joined })}
          </li>
        </ul>

        {applied ? (
          <button
            onClick={(e) => handle(e, onCancel)}
            disabled={busy}
            className="w-full border border-error text-error py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-error-container/40 transition-colors disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <X className="w-5 h-5" />
            )}
            {t('volunteerCard.cancelApply')}
          </button>
        ) : (
          <button
            onClick={(e) => handle(e, onApply)}
            disabled={busy || !open}
            className="w-full bg-secondary text-on-secondary py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            {busy ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <ArrowLeft className="w-5 h-5" />
            )}
            {open ? t('volunteerCard.applyNow') : t('volunteerCard.closed')}
          </button>
        )}
      </div>
    </motion.article>
  );
};

export default VolunteerCard;
