  import { lazy } from 'react';

  // Public
  export const Home = lazy(() => import('../pages/Home/Home'));
  export const Login = lazy(() => import('../pages/Login/Login'));
  export const CampaignsList = lazy(() => import('../pages/Campaigns/CampaignsList'));
  export const CampaignDetail = lazy(() => import('../pages/Campaigns/CampaignDetail'));

  // Profile (any authenticated role)
  export const Profile = lazy(() => import('../pages/Profile/Profile'));

  // User
  export const UserHome = lazy(() => import('../pages/User/UserHome'));
  export const Volunteer = lazy(() => import('../pages/User/Volunteer'));
  export const Donor = lazy(() => import('../pages/User/Donor'));
  export const UserHistory = lazy(() => import('../pages/User/UserHistory'));

  // Admin
  export const AdminHome = lazy(() => import('../pages/Admin/AdminHome'));
  export const UserManagement = lazy(() =>
    import('../pages/Admin/UserManagement'),
  );
  export const CreateOrganization = lazy(() =>
    import('../pages/Admin/CreateOrganization'),
  );
  export const ViewRequests = lazy(() => import('../pages/Admin/ViewRequests'));
  export const UserReports = lazy(() => import('../pages/Admin/UserReports'));
  export const TransactionHistory = lazy(() =>
    import('../pages/Admin/TransactionHistory'),
  );
  export const VolunteerLog = lazy(() => import('../pages/Admin/VolunteerLog'));

  // Beneficiary
  export const BeneficiaryHome = lazy(() =>
    import('../pages/Beneficiary/BeneficiaryHome'),
  );
  export const BeneficiaryHistory = lazy(() =>
    import('../pages/Beneficiary/BeneficiaryHistory'),
  );

  // Organization
  export const OrganizationHome = lazy(() =>
    import('../pages/Organization/OrganizationHome'),
  );
  export const OrganizationHistory = lazy(() =>
    import('../pages/Organization/OrganizationHistory'),
  );
