import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Clock,
  LayoutDashboard,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { useLogout } from '../../hooks/useLogout';
import { homeForRole } from '../../constants/roles';
import { PATHS } from '../../constants/routes';
import { cn } from '../../utils/cn';
import LogoutConfirmModal from './LogoutConfirmModal';

const initialsOf = (name) => {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const second = parts[1]?.[0] ?? '';
  return (first + second).toUpperCase() || '?';
};

const menuVariants = {
  hidden: { opacity: 0, y: -8, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.97,
    transition: { duration: 0.12, ease: 'easeIn' },
  },
};

const MenuItem = ({ icon: Icon, label, onClick, danger = false }) => (
  <button
    type="button"
    role="menuitem"
    onClick={onClick}
    className={cn(
      'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-start',
      'transition-colors duration-150 outline-none',
      'focus-visible:ring-2 focus-visible:ring-primary/30',
      danger
        ? 'text-error hover:bg-error/8 focus-visible:bg-error/8'
        : 'text-on-surface hover:bg-primary/8 hover:text-primary focus-visible:bg-primary/8',
    )}
  >
    <Icon className="w-4 h-4 shrink-0" />
    <span className="flex-1">{label}</span>
  </button>
);

const UserMenu = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  const {
    confirmOpen,
    signingOut,
    requestLogout,
    cancelLogout,
    confirmLogout,
  } = useLogout();

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => {
      if (!wrapperRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;

  const displayName = user.fullName || user.userName || t('common.user');
  const roleLabel = user.role ? t(`roles.${user.role}`, { defaultValue: user.role }) : null;
  const dashboardPath = homeForRole(user.role);

  const handleSelect = (path) => {
    setOpen(false);
    navigate(path);
  };

  const handleLogoutClick = () => {
    setOpen(false);
    requestLogout();
  };

  return (
    <>
      <div ref={wrapperRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={t('userMenu.accountMenu')}
          className={cn(
            'flex items-center gap-2.5 ps-1.5 pe-3 py-1.5 rounded-full',
            'bg-surface border border-outline-variant/60',
            'shadow-sm hover:shadow-md hover:border-primary/40',
            'transition-all duration-200 outline-none',
            'focus-visible:ring-2 focus-visible:ring-primary/30',
            open && 'border-primary/50 shadow-md',
          )}
        >
          <span
            className="relative w-8 h-8 rounded-full overflow-hidden flex items-center justify-center text-on-primary text-xs font-bold shrink-0"
            style={{
              background: 'linear-gradient(135deg, #6750a4 0%, #4f378a 60%, #765b00 140%)',
            }}
          >
            {user.profileImage ? (
              <img
                src={user.profileImage}
                alt=""
                className="w-full h-full object-cover"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            ) : (
              initialsOf(displayName)
            )}
          </span>
          <span className="hidden sm:block max-w-[140px] truncate text-sm font-bold text-on-surface">
            {displayName}
          </span>
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="text-on-surface-variant"
          >
            <ChevronDown className="w-4 h-4" />
          </motion.span>
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              role="menu"
              variants={menuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className={cn(
                'absolute end-0 mt-2 w-64 origin-top z-50',
                'bg-surface rounded-2xl border border-outline-variant/50',
                'shadow-[0_8px_30px_-12px_rgba(15,23,42,0.18)]',
                'overflow-hidden',
              )}
            >
              {/* Identity card */}
              <div className="px-4 py-3.5 bg-gradient-to-b from-primary/8 to-transparent border-b border-outline-variant/40">
                <div className="flex items-center gap-3">
                  <span
                    className="relative w-11 h-11 rounded-full overflow-hidden flex items-center justify-center text-on-primary text-sm font-bold shrink-0 shadow-sm"
                    style={{
                      background: 'linear-gradient(135deg, #6750a4 0%, #4f378a 60%, #765b00 140%)',
                    }}
                  >
                    {user.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    ) : (
                      initialsOf(displayName)
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-on-surface truncate">
                      {displayName}
                    </p>
                    {user.email && (
                      <p className="text-[11px] text-on-surface-variant truncate" dir="ltr">
                        {user.email}
                      </p>
                    )}
                    {roleLabel && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                        {roleLabel}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-1.5 space-y-0.5">
                <MenuItem
                  icon={LayoutDashboard}
                  label={t('userMenu.dashboard')}
                  onClick={() => handleSelect(dashboardPath)}
                />
                <MenuItem
                  icon={UserIcon}
                  label={t('userMenu.profile')}
                  onClick={() => handleSelect(PATHS.PROFILE)}
                />
                <MenuItem
                  icon={Clock}
                  label={t('userMenu.history')}
                  onClick={() => handleSelect(PATHS.USER_HISTORY)}
                />
              </div>

              <div className="h-px bg-outline-variant/40 mx-3" />

              <div className="p-1.5">
                <MenuItem
                  icon={LogOut}
                  label={t('userMenu.logout')}
                  onClick={handleLogoutClick}
                  danger
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <LogoutConfirmModal
        open={confirmOpen}
        onCancel={cancelLogout}
        onConfirm={confirmLogout}
        loading={signingOut}
        userName={displayName}
      />
    </>
  );
};

export default UserMenu;
