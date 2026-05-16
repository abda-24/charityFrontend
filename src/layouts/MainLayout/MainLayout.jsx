import { useEffect, useRef, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Sidebar from '../../components/Sidebar/Sidebar';
import ChatWidget from '../../components/ChatWidget';
import notificationService from '../../services/notification.service';
import { useAuth } from '../../hooks/useAuth';
import { PATHS } from '../../constants/routes';

const initials = (name = '') =>
  String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0])
    .join('')
    .toUpperCase() || 'U';

const MainLayout = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    notificationService
      .getMyNotifications()
      .then((data) => setNotifications(Array.isArray(data) ? data : []))
      .catch((error) => console.error('Failed to fetch notifications', error));
  }, []);

  useEffect(() => {
    const onDown = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const handleLogout = () => {
    setShowProfile(false);
    logout();
    navigate(PATHS.LOGIN);
  };

  const handleNavigate = (path) => {
    setShowProfile(false);
    navigate(path);
  };

  const roleHomePath = (() => {
    const role = (user?.role || '').toLowerCase();
    if (role === 'admin') return PATHS.ADMIN;
    if (role === 'beneficiary') return PATHS.BENEFICIARY;
    if (role === 'organization') return PATHS.ORGANIZATION;
    return PATHS.USER;
  })();

  return (
    <div className="app-container flex min-h-screen bg-surface-container-low">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-20 border-b border-outline-variant/30 flex justify-end items-center gap-3 px-8 bg-surface/80 backdrop-blur-xl z-10 shrink-0">
          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => {
                setShowProfile(false);
                setShowNotifications((v) => !v);
              }}
              className="relative p-3 rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors shadow-sm bg-white"
            >
              <span className="material-symbols-outlined">notifications</span>
              {notifications.some((n) => !n.isRead) && (
                <span className="absolute top-1 right-2 w-2.5 h-2.5 bg-error rounded-full animate-pulse border-2 border-white" />
              )}
            </button>
            {showNotifications && (
              <div className="absolute end-0 mt-3 w-80 bg-surface border border-outline-variant/30 rounded-2xl shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                <div className="p-4 border-b border-outline-variant/30 font-bold text-on-surface bg-surface-container-lowest flex justify-between items-center">
                  <span>{t('notifications.title')}</span>
                  <span className="text-xs text-primary cursor-pointer hover:underline">
                    {t('notifications.markAllRead')}
                  </span>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map((n, i) => (
                      <div
                        key={i}
                        className={`p-4 border-b border-outline-variant/10 text-sm hover:bg-surface-container-low transition-colors cursor-pointer ${
                          n.isRead ? 'opacity-70' : 'bg-primary/5 font-bold'
                        }`}
                      >
                        <div className="flex gap-3">
                          <span
                            className={`material-symbols-outlined text-xl ${
                              n.isRead ? 'text-on-surface-variant' : 'text-primary'
                            }`}
                          >
                            {n.icon || 'notifications'}
                          </span>
                          <div>
                            <p className="text-on-surface">{n.message || n.title}</p>
                            <span className="text-[10px] text-on-surface-variant mt-1 block">
                              {n.date
                                ? new Date(n.date).toLocaleDateString()
                                : t('common.now')}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center flex flex-col items-center gap-2 text-on-surface-variant">
                      <span className="material-symbols-outlined text-4xl opacity-50">
                        notifications_paused
                      </span>
                      <p className="text-sm">{t('notifications.none')}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => {
                setShowNotifications(false);
                setShowProfile((v) => !v);
              }}
              className="flex items-center gap-2.5 pl-3 pr-1.5 py-1.5 rounded-full bg-white shadow-sm border border-outline-variant/30 hover:border-primary/40 transition-colors"
            >
              <div className="text-end hidden sm:block leading-tight">
                <p className="text-sm font-bold text-on-surface truncate max-w-[140px]">
                  {user?.fullName || t('common.user')}
                </p>
                <p className="text-[10px] text-on-surface-variant/70 truncate max-w-[140px]">
                  {user?.email || ''}
                </p>
              </div>
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.fullName || t('mainLayout.profileAlt')}
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-primary/20"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-[#6750a4] text-white flex items-center justify-center text-xs font-bold ring-2 ring-primary/20">
                  {initials(user?.fullName)}
                </div>
              )}
            </button>

            {showProfile && (
              <div className="absolute end-0 mt-3 w-72 bg-surface border border-outline-variant/30 rounded-2xl shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                <div className="p-5 bg-gradient-to-bl from-primary to-[#6750a4] text-white">
                  <div className="flex items-center gap-3">
                    {user?.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt={user.fullName || t('mainLayout.profileAlt')}
                        className="w-12 h-12 rounded-full object-cover ring-2 ring-white/40"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-white/15 backdrop-blur-sm text-white flex items-center justify-center text-sm font-bold ring-2 ring-white/40">
                        {initials(user?.fullName)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-bold truncate">
                        {user?.fullName || t('common.user')}
                      </p>
                      <p className="text-[11px] text-white/75 truncate" dir="ltr">
                        {user?.email || ''}
                      </p>
                    </div>
                  </div>
                </div>

                <ul className="py-2">
                  <li>
                    <button
                      onClick={() => handleNavigate(PATHS.PROFILE)}
                      className="w-full flex items-center gap-3 px-5 py-3 text-start text-sm font-bold text-on-surface hover:bg-primary-container/20 hover:text-primary transition-colors"
                    >
                      <span className="material-symbols-outlined text-[20px]">manage_accounts</span>
                      {t('mainLayout.profileLink')}
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => handleNavigate(roleHomePath)}
                      className="w-full flex items-center gap-3 px-5 py-3 text-start text-sm font-bold text-on-surface hover:bg-primary-container/20 hover:text-primary transition-colors"
                    >
                      <span className="material-symbols-outlined text-[20px]">dashboard</span>
                      {t('mainLayout.dashboardLink')}
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => handleNavigate(PATHS.HOME)}
                      className="w-full flex items-center gap-3 px-5 py-3 text-start text-sm font-bold text-on-surface hover:bg-primary-container/20 hover:text-primary transition-colors"
                    >
                      <span className="material-symbols-outlined text-[20px]">home</span>
                      {t('mainLayout.homeLink')}
                    </button>
                  </li>
                </ul>

                <div className="border-t border-outline-variant/30">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-5 py-3 text-start text-sm font-bold text-error hover:bg-error/10 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]">logout</span>
                    {t('common.logout')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-8 lg:p-12 overflow-y-auto relative">
          <Outlet />
        </main>
      </div>
      <ChatWidget />
    </div>
  );
};

export default MainLayout;
