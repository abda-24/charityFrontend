import { Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout/MainLayout';
import Layout from '../components/Layout/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import { FullPageSpinner } from '../components/ui';
import { ROLES } from '../constants/roles';
import { PATHS } from '../constants/routes';
import {
  Home,
  Login,
  CampaignsList,
  CampaignDetail,
  Profile,
  UserHome,
  Volunteer,
  Donor,
  UserHistory,
  AdminHome,
  UserManagement,
  CreateOrganization,
  ViewRequests,
  UserReports,
  TransactionHistory,
  VolunteerLog,
  BeneficiaryHome,
  BeneficiaryHistory,
  OrganizationHome,
  OrganizationHistory,
} from './lazyPages';

const withSuspense = (element) => (
  <Suspense fallback={<FullPageSpinner />}>{element}</Suspense>
);

const protectedSection = (allowedRoles, children) => ({
  element: <ProtectedRoute allowedRoles={allowedRoles} />,
  children: [
    {
      element: <MainLayout />,
      children: children.map((route) => ({
        ...route,
        element: withSuspense(route.element),
      })),
    },
  ],
});

export const routes = createBrowserRouter([
  {
    path: PATHS.HOME,
    element: <Layout />,
    children: [
      { index: true, element: withSuspense(<Home />) },
      { path: PATHS.CAMPAIGNS, element: withSuspense(<CampaignsList />) },
      { path: PATHS.CAMPAIGN_DETAIL, element: withSuspense(<CampaignDetail />) },
    ],
  },
  {
    path: PATHS.LOGIN,
    element: withSuspense(<Login />),
  },
  // Profile page — any authenticated role.
  protectedSection([], [
    { path: PATHS.PROFILE, element: <Profile /> },
  ]),
  protectedSection([ROLES.USER, ROLES.VOLUNTEER], [
    { path: PATHS.USER, element: <UserHome /> },
    { path: PATHS.USER_VOLUNTEER, element: <Volunteer /> },
    { path: PATHS.USER_DONOR, element: <Donor /> },
    { path: PATHS.USER_HISTORY, element: <UserHistory /> },
  ]),
  protectedSection([ROLES.ADMIN], [
    { path: PATHS.ADMIN, element: <AdminHome /> },
    { path: PATHS.ADMIN_USERS, element: <UserManagement /> },
    { path: PATHS.ADMIN_CREATE_ORG, element: <CreateOrganization /> },
    { path: PATHS.ADMIN_REQUESTS, element: <ViewRequests /> },
    { path: PATHS.ADMIN_REPORTS, element: <UserReports /> },
    { path: PATHS.ADMIN_TRANSACTIONS, element: <TransactionHistory /> },
    { path: PATHS.ADMIN_VOLUNTEERS, element: <VolunteerLog /> },
  ]),
  protectedSection([ROLES.BENEFICIARY], [
    { path: PATHS.BENEFICIARY, element: <BeneficiaryHome /> },
    { path: PATHS.BENEFICIARY_HISTORY, element: <BeneficiaryHistory /> },
  ]),
  protectedSection([ROLES.ORGANIZATION], [
    { path: PATHS.ORGANIZATION, element: <OrganizationHome /> },
    { path: PATHS.ORGANIZATION_HISTORY, element: <OrganizationHistory /> },
  ]),
  { path: '*', element: <Navigate to={PATHS.HOME} replace /> },
]);
