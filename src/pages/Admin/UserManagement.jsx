import { useState, useEffect } from 'react';
import adminService from '../../services/admin.service';
import notify from '../../utils/notify';
import { extractErrorMessage } from '../../api/client';
import { ROLES, ROLE_LABELS_AR, normalizeRole } from '../../constants/roles';

// Per-actor color so the table makes the role obvious at a glance.
const ROLE_COLORS = {
  [ROLES.ADMIN]: 'bg-error-container/20 text-error',
  [ROLES.USER]: 'bg-primary-container/20 text-primary',
  [ROLES.BENEFICIARY]: 'bg-tertiary-container/20 text-tertiary',
  [ROLES.ORGANIZATION]: 'bg-secondary-container/30 text-secondary',
};

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newOrg, setNewOrg] = useState({ name: '', email: '', password: '', logo: null });
  const [creatingOrg, setCreatingOrg] = useState(false);
  const [dropdownOpenId, setDropdownOpenId] = useState(null);

  const fetchUsersList = async () => {
    const res = await adminService.getUsers();
    const list = Array.isArray(res)
      ? res
      : res?.data?.items ?? res?.items ?? res?.data ?? [];
    setUsers(list);
  };

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    if (creatingOrg) return;
    try {
      setCreatingOrg(true);
      const fd = new FormData();
      fd.append('Name', newOrg.name.trim());
      fd.append('Email', newOrg.email.trim());
      fd.append('Password', newOrg.password);
      if (newOrg.logo) fd.append('Logo', newOrg.logo);
      await adminService.createOrganization(fd);
      notify.success('تم إنشاء حساب المنظمة بنجاح');
      setIsModalOpen(false);
      setNewOrg({ name: '', email: '', password: '', logo: null });
      await fetchUsersList();
    } catch (error) {
      notify.error(extractErrorMessage(error, 'فشل إنشاء حساب المنظمة'));
    } finally {
      setCreatingOrg(false);
    }
  };

  const handleRemoveUser = () => {
    notify.success('تمت إزالة المستخدم');
    setDropdownOpenId(null);
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await adminService.getUsers();
        // Backend wraps responses as { success, message, data: { items, totalCount, ... } }.
        // Fall back through the possible shapes so this still works if it's ever changed.
        const list = Array.isArray(res)
          ? res
          : res?.data?.items ?? res?.items ?? res?.data ?? [];
        setUsers(list);
      } catch {
        notify.error('فشل جلب المستخدمين');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center min-h-[60vh]"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Page Header */}
      <div className="flex justify-between items-end mb-12">
        <div>
          <h2 className="font-display-lg text-display-lg text-on-background mb-2">إدارة المستخدمين</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant">إدارة وتتبع الأدوار وحالات النشاط لمجتمع العطاء الخاص بك.</p>
        </div>
        <div className="flex gap-4">
          <button className="px-6 py-3 bg-surface-container-lowest border border-outline-variant text-on-surface font-body-md font-bold rounded-xl flex items-center gap-2 hover:bg-surface-container-high transition-all shadow-sm">
            <span className="material-symbols-outlined">file_download</span>
            تصدير البيانات
          </button>
          <button onClick={() => setIsModalOpen(true)} className="px-6 py-3 bg-primary text-on-primary font-body-md font-bold rounded-xl flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95 transition-all">
            <span className="material-symbols-outlined">domain_add</span>
            إضافة منظمة
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <StatCard icon="group" title="إجمالي المستخدمين" value="12,482" change="+12%" color="bg-primary-container/20 text-primary" />
        <StatCard icon="volunteer_activism" title="المتطوعون النشطون" value="3,120" change="+5%" color="bg-tertiary-container/20 text-tertiary" />
        <StatCard icon="favorite" title="المتبرعون الجدد" value="842" change="+18%" color="bg-secondary-container/20 text-secondary" />
        <StatCard icon="person_off" title="المستخدمون المعلقون" value="14" change="" color="bg-error-container/20 text-error" />
      </div>

      {/* User Data Table */}
      <div className="bg-surface/80 backdrop-blur-xl rounded-3xl border border-outline-variant/30 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-outline-variant flex justify-between items-center bg-white/30">
          <h4 className="font-headline-sm text-headline-sm text-on-surface">إدارة المستخدمين</h4>
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors">
              <span className="material-symbols-outlined">filter_list</span>
            </button>
            <button className="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors">
              <span className="material-symbols-outlined">sort</span>
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-surface-container-low/50 text-on-surface-variant border-b border-outline-variant">
                <th className="px-8 py-4 font-label-caps text-label-caps">اسم المستخدم</th>
                <th className="px-8 py-4 font-label-caps text-label-caps">البريد الإلكتروني</th>
                <th className="px-8 py-4 font-label-caps text-label-caps">الدور</th>
                <th className="px-8 py-4 font-label-caps text-label-caps">تاريخ الانضمام</th>
                <th className="px-8 py-4 font-label-caps text-label-caps text-center">الحالة</th>
                <th className="px-8 py-4 font-label-caps text-label-caps text-left">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {users.length > 0 ? (
                users.map((user, idx) => {
                  const roleKey = normalizeRole(user.role);
                  return (
                    <UserRow
                      key={user.id || idx}
                      name={user.fullName || user.name || 'مستخدم'}
                      id={`#${user.id || 4900 + idx}`}
                      email={user.email || 'غير متوفر'}
                      role={ROLE_LABELS_AR[roleKey] || 'مستخدم'}
                      roleColor={ROLE_COLORS[roleKey] || ROLE_COLORS[ROLES.USER]}
                      date={user.createdAt || user.date ? new Date(user.createdAt || user.date).toLocaleDateString('ar-EG') : 'تاريخ غير متوفر'}
                      active={!user.isLockedOut && user.isActive !== false}
                      img={user.avatar || user.profilePictureUrl || 'https://placehold.co/100x100/png'}
                      isOpen={dropdownOpenId === (user.id || idx)}
                      onToggle={() => setDropdownOpenId(dropdownOpenId === (user.id || idx) ? null : (user.id || idx))}
                      onRemove={() => handleRemoveUser(user.id || idx)}
                    />
                  );
                })
              ) : (
                <>
                  <UserRow name="أحمد منصور" id="#4920" email="ahmed.m@example.com" role="متبرع" date="12 أكتوبر 2023" active img="https://lh3.googleusercontent.com/aida-public/AB6AXuDuQ6vDl-GBkQvtbo1VJvhg23k0mnjeBIvg2SwVwkcr-TF0YZ2uNitkFJqKSY2p8GElkAIB1kpdm740aV4E5sGzNBSy1wKW3b9p69-17OhLeI9Bv_345BQZWsbRT0_Nyge6t9VFwf4JR5TbB6sBzEGkaWpr1Bfbqfk_5oGfvZIXWoNIdu7vWTGNOFmvYAHZP6NHGzR_cD7Lv6eR1PTyrc8Pqx9moKDFuc2Nrh0vrB55UF5Dr5UfxxjDrRn0LG6F-FemXq319Q_2znKn" isOpen={dropdownOpenId === '#4920'} onToggle={() => setDropdownOpenId(dropdownOpenId === '#4920' ? null : '#4920')} onRemove={() => handleRemoveUser('#4920')} />
                  <UserRow name="سارة راشد" id="#4921" email="sara.r@example.com" role="متطوع" roleColor="bg-tertiary-container/20 text-tertiary" date="05 نوفمبر 2023" active img="https://lh3.googleusercontent.com/aida-public/AB6AXuAwmP7W2qjS-cdFluKe1KTKqs2UuFn22_YVgIJOSpYF7rjL8fYSkTCjV-cY_fxjpJgBV-cDX1WfxaF_GkKzJJCZgVi_8Ar9bLjBkz_BBZvA6YJalvIJUJ14Ru4xc_D0a779q8WRwDdXjUPqpwIeIoxJnhpmDioaHBhI63hvTaTB6j8fRUKAgByn3Z8uLM81nh-WO_gKT9mkeaB3nDZl7-TyAtBfRO7PVfu7mEPWzpetNPmtm29msd41OJ9YTCZ1QEYW86lhSVKQr8YU" isOpen={dropdownOpenId === '#4921'} onToggle={() => setDropdownOpenId(dropdownOpenId === '#4921' ? null : '#4921')} onRemove={() => handleRemoveUser('#4921')} />
                  <UserRow name="خالد العمر" id="#4922" email="khaled.a@example.com" role="متبرع" date="18 نوفمبر 2023" active={false} img="https://lh3.googleusercontent.com/aida-public/AB6AXuBthxEvaHrv7ewGV2DV5kMEavjwEgGhhe0ShyNEZw3etuCpGCAtUw2rEK0Je-CTEImUhzzdUe6vx67ivd8C5HAlJiHPipLcL4I37UObRQt0oH5kFZGxKhRkTAUMG40CaVBmh15PEq-UfFqgc2I8Ua5ODvvPLf07RJE8SUr43GWcvY470NH-MemyV_XnwXlWwLtULhgerqs9aDvHHlCjr8dtZlYxl3cYSUBRBTC66G9Mi-AFKYq1jMsxDuGA-xKNGPfcw_VExFSPiuVI" isOpen={dropdownOpenId === '#4922'} onToggle={() => setDropdownOpenId(dropdownOpenId === '#4922' ? null : '#4922')} onRemove={() => handleRemoveUser('#4922')} />
                  <UserRow name="ليلى يوسف" id="#4923" email="layla.y@example.com" role="متطوع" roleColor="bg-tertiary-container/20 text-tertiary" date="01 ديسمبر 2023" active img="https://lh3.googleusercontent.com/aida-public/AB6AXuBjlRwHlBuBAGr2pFIFo_Dy4G10PD3ob_B6QHzNDeYeuKm_vGYAFgD4Bm6rX5r88Ez3NnFk5RSbj6sBciK0pJLjMQfjes3zHQg_uGM9AD2IRp70mrwwtEBoyqDjImL-3xvLeswhhC2bhmGCXdQ2f0ik5nWsTZU0MLNK1OAmu-HVcx2xH0FJ3pGrjweLa-bpA_2vsuphIjcLJOpLY7UEhSMkOmE-ANIvkRhhJpj9v4SFuQGNgTwJ5Xouv7EMso10w0BS9OqI3hmJsYK5" isOpen={dropdownOpenId === '#4923'} onToggle={() => setDropdownOpenId(dropdownOpenId === '#4923' ? null : '#4923')} onRemove={() => handleRemoveUser('#4923')} />
                </>
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="px-8 py-6 border-t border-outline-variant bg-white/30 flex justify-between items-center">
          <p className="font-body-md text-on-surface-variant opacity-70">عرض 1-10 من أصل 12,482 مستخدم</p>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high disabled:opacity-30 transition-all"><span className="material-symbols-outlined">chevron_right</span></button>
            <button className="w-10 h-10 rounded-lg bg-primary text-on-primary font-bold shadow-md">1</button>
            <button className="w-10 h-10 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-all">2</button>
            <button className="w-10 h-10 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-all">3</button>
            <span className="mx-1 text-on-surface-variant">...</span>
            <button className="w-10 h-10 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-all">120</button>
            <button className="p-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high transition-all"><span className="material-symbols-outlined">chevron_left</span></button>
          </div>
        </div>
      </div>
      {/* Add Organization Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-outline-variant flex justify-between items-center">
              <h3 className="font-headline-sm text-headline-sm text-on-surface">إضافة منظمة جديدة</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-on-surface-variant hover:text-error transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateOrg} className="p-6 space-y-4 text-right">
              <div>
                <label className="block text-sm font-bold text-on-surface mb-2">اسم المنظمة</label>
                <input required type="text" value={newOrg.name} onChange={e => setNewOrg({...newOrg, name: e.target.value})} className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 focus:border-primary outline-none text-right" placeholder="مثال: جمعية الإحسان" />
              </div>
              <div>
                <label className="block text-sm font-bold text-on-surface mb-2">البريد الإلكتروني</label>
                <input required type="email" value={newOrg.email} onChange={e => setNewOrg({...newOrg, email: e.target.value})} className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 focus:border-primary outline-none text-right" dir="ltr" placeholder="org@example.com" />
              </div>
              <div>
                <label className="block text-sm font-bold text-on-surface mb-2">كلمة المرور</label>
                <input required type="password" value={newOrg.password} onChange={e => setNewOrg({...newOrg, password: e.target.value})} className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 focus:border-primary outline-none text-right" dir="ltr" placeholder="••••••••" />
              </div>
              <div>
                <label className="block text-sm font-bold text-on-surface mb-2">شعار المنظمة (Logo)</label>
                <input type="file" accept="image/*" onChange={e => setNewOrg({...newOrg, logo: e.target.files[0]})} className="w-full text-sm text-on-surface-variant file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 transition-colors" />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="submit" className="flex-1 bg-primary text-on-primary py-3 rounded-xl font-bold hover:bg-primary-container transition-colors shadow-sm">إنشاء المنظمة</button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-surface-container border border-outline-variant py-3 rounded-xl font-bold text-on-surface hover:bg-surface-container-high transition-colors">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, title, value, change, color }) => (
  <div className="bg-surface/70 backdrop-blur-xl p-6 rounded-2xl border border-outline-variant/30 shadow-sm hover:shadow-md transition-all">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl ${color}`}>
        <span className="material-symbols-outlined">{icon}</span>
      </div>
      {change && <span className="text-green-600 bg-green-50 px-3 py-1 rounded-full text-xs font-bold shadow-sm">{change}</span>}
    </div>
    <p className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider mb-1 opacity-70">{title}</p>
    <h3 className="font-headline-sm text-headline-sm text-on-surface">{value}</h3>
  </div>
);

const UserRow = ({ name, id, email, role, date, active, img, roleColor = "bg-primary-container/20 text-primary", isOpen, onToggle, onRemove }) => (
  <tr className="hover:bg-primary-container/5 transition-colors group">
    <td className="px-8 py-5">
      <div className="flex items-center gap-4">
        <img alt={name} className="w-10 h-10 rounded-full object-cover border border-outline-variant shadow-sm" src={img} />
        <div>
          <p className="font-body-md font-bold text-on-background group-hover:text-primary transition-colors">{name}</p>
          <p className="text-xs text-on-surface-variant opacity-60">ID: {id}</p>
        </div>
      </div>
    </td>
    <td className="px-8 py-5 font-body-md text-on-surface-variant opacity-80">{email}</td>
    <td className="px-8 py-5">
      <span className={`inline-flex items-center px-4 py-1 rounded-full text-xs font-bold ${roleColor}`}>{role}</span>
    </td>
    <td className="px-8 py-5 font-body-md text-on-surface-variant opacity-80">{date}</td>
    <td className="px-8 py-5 text-center">
      <div className="flex justify-center">
        <label className="relative inline-flex items-center cursor-pointer">
          <input checked={active} className="sr-only peer" type="checkbox" readOnly />
          <div className="w-11 h-6 bg-outline-variant peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary shadow-inner"></div>
        </label>
      </div>
    </td>
    <td className="px-8 py-5 text-left relative">
      <button onClick={onToggle} className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-full transition-all">
        <span className="material-symbols-outlined">more_vert</span>
      </button>
      {isOpen && (
        <div className="absolute left-8 top-12 mt-1 w-32 bg-surface border border-outline-variant rounded-xl shadow-lg z-10 py-2">
          <button onClick={onRemove} className="w-full text-right px-4 py-2 text-sm text-error hover:bg-error/10 transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">delete</span>
            إزالة
          </button>
        </div>
      )}
    </td>
  </tr>
);

export default UserManagement;
