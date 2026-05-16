import { useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Wallet,
  Users,
  AlertTriangle,
  HeartHandshake,
  RefreshCw,
} from 'lucide-react';
import adminService from '../../services/admin.service';
import { useApi } from '../../hooks/useApi';
import {
  Card,
  CardHeader,
  CardBody,
  StatCard,
  Badge,
  DataTable,
  ErrorState,
} from '../../components/ui';

// --- Defensive extractors: backend response shapes are unverified ---

const num = (...candidates) => {
  for (const c of candidates) {
    if (typeof c === 'number' && !Number.isNaN(c)) return c;
  }
  return undefined;
};

const pickArray = (source, ...keys) => {
  if (Array.isArray(source)) return source;
  if (!source || typeof source !== 'object') return [];
  for (const k of keys) {
    if (Array.isArray(source[k])) return source[k];
  }
  if (Array.isArray(source.data)) return source.data;
  if (Array.isArray(source.items)) return source.items;
  return [];
};

const formatCurrency = (value) => {
  if (typeof value !== 'number') return '—';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return value.toLocaleString('ar-EG');
};

const normalizeChartData = (analytics) => {
  const rows = pickArray(
    analytics,
    'monthlyDonations',
    'donationTrends',
    'trends',
    'chart',
    'monthly',
  );
  return rows
    .map((row) => {
      if (row == null) return null;
      const label =
        row.label ?? row.month ?? row.name ?? row.date ?? row.period ?? '';
      const value = num(
        row.value,
        row.total,
        row.donations,
        row.amount,
        row.count,
      );
      return { label: String(label), value: value ?? 0 };
    })
    .filter(Boolean);
};

const STATUS_VARIANT = {
  pending: 'warning',
  approved: 'success',
  accepted: 'success',
  rejected: 'error',
  declined: 'error',
  underreview: 'info',
};

const STATUS_LABEL = {
  pending: 'قيد الانتظار',
  approved: 'مقبول',
  accepted: 'مقبول',
  rejected: 'مرفوض',
  declined: 'مرفوض',
  underreview: 'قيد المراجعة',
};

const statusKey = (status) =>
  String(status ?? '').toLowerCase().replace(/[\s_-]/g, '');

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

const AdminHome = () => {
  const statsApi = useApi(adminService.getDashboardStats);
  const platformApi = useApi(adminService.getStatistics);
  const analyticsApi = useApi(adminService.getAnalytics);

  // Two parallel queues so the dashboard tables stay separated.
  const fetchBeneficiaryReqs = useCallback(
    () => adminService.getBeneficiaryRequests({ role: 'Beneficiary', pageSize: 20 }),
    [],
  );
  const fetchOrganizationReqs = useCallback(
    () => adminService.getBeneficiaryRequests({ role: 'Organization', pageSize: 20 }),
    [],
  );
  const requestsApi = useApi(fetchBeneficiaryReqs);
  const orgRequestsApi = useApi(fetchOrganizationReqs);

  const stats = statsApi.data ?? {};
  const platform = platformApi.data ?? {};

  const totalDonations = num(
    stats.totalDonations,
    stats.totalRaised,
    platform.totalDonations,
  );
  const activeUsers = num(
    stats.activeUsers,
    stats.totalUsers,
    platform.activeUsers,
    platform.totalUsers,
  );
  const totalCampaigns = num(
    stats.totalCampaigns,
    stats.activeCampaigns,
    platform.totalCampaigns,
  );
  const pendingRequests = num(
    stats.pendingRequests,
    stats.pendingCount,
    platform.pendingRequests,
  );

  const chartData = useMemo(
    () => normalizeChartData(analyticsApi.data),
    [analyticsApi.data],
  );

  const requestRows = useMemo(
    () => pickArray(requestsApi.data?.data ?? requestsApi.data, 'requests', 'items'),
    [requestsApi.data],
  );

  const orgRequestRows = useMemo(
    () => pickArray(orgRequestsApi.data?.data ?? orgRequestsApi.data, 'requests', 'items'),
    [orgRequestsApi.data],
  );

  const columns = [
    {
      key: 'beneficiaryName',
      header: 'المستفيد',
      render: (row) => (
        <span className="font-bold text-on-surface">
          {row.beneficiaryName ?? row.fullName ?? row.userName ?? 'مستفيد'}
        </span>
      ),
    },
    {
      key: 'category',
      header: 'نوع الطلب',
      render: (row) =>
        row.category ?? row.type ?? row.requestType ?? 'دعم عام',
    },
    {
      key: 'amount',
      header: 'المبلغ المطلوب',
      render: (row) => {
        const value = num(row.amount, row.requestedAmount, row.targetAmount);
        return (
          <span className="text-primary font-bold">
            {value !== undefined ? `${value.toLocaleString('ar-EG')} ج.م` : '—'}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'الحالة',
      render: (row) => {
        const k = statusKey(row.status);
        return (
          <Badge variant={STATUS_VARIANT[k] ?? 'neutral'}>
            {STATUS_LABEL[k] ?? row.status ?? 'غير محدد'}
          </Badge>
        );
      },
    },
    {
      key: 'createdAt',
      header: 'التاريخ',
      className: 'text-on-surface-variant text-sm',
      render: (row) => {
        const raw = row.createdAt ?? row.date ?? row.submittedAt;
        if (!raw) return 'منذ فترة';
        const d = new Date(raw);
        return Number.isNaN(d.getTime())
          ? 'منذ فترة'
          : d.toLocaleDateString('ar-EG');
      },
    },
  ];

  const statsLoading = statsApi.loading || platformApi.loading;

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      {/* Headline */}
      <motion.div variants={item} className="mb-10">
        <h1 className="font-display-lg text-display-lg text-primary mb-2">
          لوحة التحكم الرئيسية
        </h1>
        <p className="font-body-lg text-on-surface-variant max-w-2xl">
          متابعة الأداء الحي للمنصة والنشاطات الخيرية الجارية عبر جميع القطاعات.
        </p>
      </motion.div>

      {/* KPI row */}
      <motion.div
        variants={item}
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10"
      >
        <StatCard
          icon={Wallet}
          tone="primary"
          label="إجمالي التبرعات"
          value={
            totalDonations !== undefined
              ? `${formatCurrency(totalDonations)} ج.م`
              : '—'
          }
          loading={statsLoading}
        />
        <StatCard
          icon={Users}
          tone="secondary"
          label="المستخدمون النشطون"
          value={
            activeUsers !== undefined
              ? activeUsers.toLocaleString('ar-EG')
              : '—'
          }
          loading={statsLoading}
        />
        <StatCard
          icon={HeartHandshake}
          tone="tertiary"
          label="إجمالي الحملات"
          value={
            totalCampaigns !== undefined
              ? totalCampaigns.toLocaleString('ar-EG')
              : '—'
          }
          loading={statsLoading}
        />
        <StatCard
          icon={AlertTriangle}
          tone="error"
          urgent
          label="الطلبات المعلقة"
          value={
            pendingRequests !== undefined
              ? pendingRequests.toLocaleString('ar-EG')
              : '—'
          }
          loading={statsLoading}
        />
      </motion.div>

      {/* Donation trends chart */}
      <motion.div variants={item} className="mb-10">
        <Card>
          <CardHeader
            title="اتجاهات التبرعات"
            subtitle="حركة التبرعات على المنصة عبر الفترات الأخيرة"
            action={
              analyticsApi.error && (
                <button
                  onClick={() => analyticsApi.execute()}
                  className="flex items-center gap-1.5 text-primary text-sm font-bold hover:underline"
                >
                  <RefreshCw className="w-4 h-4" />
                  إعادة المحاولة
                </button>
              )
            }
          />
          <CardBody>
            {analyticsApi.error ? (
              <ErrorState
                message={analyticsApi.error}
                onRetry={() => analyticsApi.execute()}
              />
            ) : analyticsApi.loading ? (
              <div className="h-72 w-full animate-pulse rounded-2xl bg-surface-container-highest/70" />
            ) : chartData.length === 0 ? (
              <div className="h-72 flex items-center justify-center text-on-surface-variant">
                لا توجد بيانات كافية لعرض الرسم البياني
              </div>
            ) : (
              <div className="h-72 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="donationFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#6750a4"
                          stopOpacity={0.35}
                        />
                        <stop
                          offset="100%"
                          stopColor="#6750a4"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#cbc4d2"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: '#494551' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: '#494551' }}
                      tickLine={false}
                      axisLine={false}
                      width={48}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: '1px solid #cbc4d2',
                        fontFamily: 'inherit',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#4f378a"
                      strokeWidth={2.5}
                      fill="url(#donationFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardBody>
        </Card>
      </motion.div>

      {/* Recent beneficiary requests */}
      <motion.div variants={item} className="mb-10">
        <Card className="overflow-hidden">
          <CardHeader
            title="أحدث طلبات المستفيدين"
            subtitle="طلبات الدعم الفردية التي تحتاج إلى مراجعة الإدارة"
          />
          {requestsApi.error ? (
            <ErrorState
              message={requestsApi.error}
              onRetry={() => requestsApi.execute()}
            />
          ) : (
            <DataTable
              columns={columns}
              data={requestRows}
              loading={requestsApi.loading}
              searchKeys={['beneficiaryName', 'fullName', 'category', 'status']}
              searchPlaceholder="ابحث باسم المستفيد أو الحالة..."
              emptyTitle="لا توجد طلبات حالياً"
              emptyDescription="ستظهر هنا طلبات الدعم الجديدة فور ورودها."
            />
          )}
        </Card>
      </motion.div>

      {/* Recent organization campaign requests */}
      <motion.div variants={item}>
        <Card className="overflow-hidden">
          <CardHeader
            title="أحدث طلبات المنظمات"
            subtitle="طلبات إنشاء حملات مقدّمة من المنظمات الخيرية"
          />
          {orgRequestsApi.error ? (
            <ErrorState
              message={orgRequestsApi.error}
              onRetry={() => orgRequestsApi.execute()}
            />
          ) : (
            <DataTable
              columns={columns}
              data={orgRequestRows}
              loading={orgRequestsApi.loading}
              searchKeys={['beneficiaryName', 'fullName', 'category', 'status']}
              searchPlaceholder="ابحث باسم المنظمة أو نوع الحملة..."
              emptyTitle="لا توجد طلبات منظمات حالياً"
              emptyDescription="ستظهر هنا طلبات الحملات من المنظمات فور ورودها."
            />
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default AdminHome;
