import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { ROLES, normalizeRole } from '../../constants/roles';
import './Sidebar.css';

const Sidebar = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const path = location.pathname;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const allGroups = {
    user: {
      title: t('sidebar.user.title'),
      links: [
        { name: t('sidebar.user.home'), path: '/user', icon: 'dashboard' },
        { name: t('sidebar.user.volunteer'), path: '/user/volunteer', icon: 'volunteer_activism' },
        { name: t('sidebar.user.donor'), path: '/user/donor', icon: 'favorite' },
        { name: t('sidebar.user.history'), path: '/user/history', icon: 'history' },
      ]
    },
    admin: {
      title: t('sidebar.admin.title'),
      links: [
        { name: t('sidebar.admin.overview'), path: '/admin', icon: 'monitoring' },
        { name: t('sidebar.admin.users'), path: '/admin/users', icon: 'group' },
        { name: t('sidebar.admin.createOrg'), path: '/admin/create-org', icon: 'campaign' },
        { name: t('sidebar.admin.requests'), path: '/admin/requests', icon: 'pending_actions' },
        { name: t('sidebar.admin.volunteers'), path: '/admin/volunteers', icon: 'volunteer_activism' },
        { name: t('sidebar.admin.transactions'), path: '/admin/transactions', icon: 'receipt_long' },
        { name: t('sidebar.admin.reports'), path: '/admin/reports', icon: 'analytics' },
      ]
    },
    beneficiary: {
      title: t('sidebar.beneficiary.title'),
      links: [
        { name: t('sidebar.beneficiary.home'), path: '/beneficiary', icon: 'home' },
        { name: t('sidebar.beneficiary.history'), path: '/beneficiary/history', icon: 'history_edu' },
      ]
    },
    organization: {
      title: t('sidebar.organization.title'),
      links: [
        { name: t('sidebar.organization.home'), path: '/organization', icon: 'corporate_fare' },
        { name: t('sidebar.organization.history'), path: '/organization/history', icon: 'history_edu' },
      ]
    }
  };

  let activeGroup = null;
  if (path.startsWith('/admin')) {
    activeGroup = allGroups.admin;
  } else if (path.startsWith('/user')) {
    activeGroup = allGroups.user;
  } else if (path.startsWith('/beneficiary')) {
    activeGroup = allGroups.beneficiary;
  } else if (path.startsWith('/organization')) {
    activeGroup = allGroups.organization;
  } else if (user) {
    const role = normalizeRole(user.role);
    if (role === ROLES.ADMIN) activeGroup = allGroups.admin;
    else if (role === ROLES.BENEFICIARY) activeGroup = allGroups.beneficiary;
    else if (role === ROLES.ORGANIZATION) activeGroup = allGroups.organization;
    else activeGroup = allGroups.user;
  }

  if (!activeGroup) return null;

  const roleLabel = path.startsWith('/admin')
    ? t('sidebar.roles.admin')
    : path.startsWith('/user')
    ? t('sidebar.roles.user')
    : path.startsWith('/organization')
    ? t('sidebar.roles.organization')
    : t('sidebar.roles.beneficiary');

  return (
    <aside className="sidebar w-72 h-screen sticky top-0 bg-surface border-l border-outline-variant flex flex-col shadow-sm">
      <Link to="/" className="sidebar-brand p-8 flex items-center gap-3 hover:opacity-80 transition-opacity">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-on-primary shadow-lg shadow-primary/20">
          <span className="material-symbols-outlined">diversity_3</span>
        </div>
        <span className="brand-name font-display-md text-headline-sm text-primary">{t('brand.sidebarName')}</span>
      </Link>

      <div className="sidebar-scroll flex-1 px-4 overflow-y-auto space-y-8">
        <div className="sidebar-group">
          <h4 className="group-title px-4 mb-4 text-label-caps text-on-surface-variant opacity-60 uppercase tracking-widest text-[10px] font-bold">
            {activeGroup.title}
          </h4>
          <div className="group-links space-y-1">
            {activeGroup.links.map((link, idx) => (
              <NavLink
                key={idx}
                to={link.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 font-body-md ${isActive
                    ? 'bg-primary text-on-primary shadow-md shadow-primary/20'
                    : 'text-on-surface-variant hover:bg-primary-container/10 hover:text-primary'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[22px]">{link.icon}</span>
                <span className="font-bold">{link.name}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </div>

      <div className="sidebar-footer p-6 mt-auto border-t border-outline-variant/30">
        <div className="user-profile p-4 bg-surface-container-low rounded-2xl flex items-center gap-3 border border-outline-variant/10">
          {user?.profileImage ? (
            <img
              src={user.profileImage}
              alt={t('mainLayout.profileAlt')}
              className="w-10 h-10 rounded-full object-cover shadow-inner"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-secondary-fixed text-secondary flex items-center justify-center font-bold shadow-inner uppercase">
              {user?.fullName ? user.fullName.substring(0, 2) : 'US'}
            </div>
          )}
          <div className="user-info overflow-hidden">
            <p className="user-name font-bold text-on-surface truncate text-sm">
              {user?.fullName || t('common.user')}
            </p>
            <p className="user-role text-[10px] text-on-surface-variant opacity-70 uppercase tracking-tighter">
              {roleLabel}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="ms-auto text-on-surface-variant hover:text-error transition-colors"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
