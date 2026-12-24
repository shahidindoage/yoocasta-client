import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import ProtectedRoute from './auth/ProtectedRoute';

// Auth pages
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import VerifyEmail from './pages/auth/VerifyEmail';
import VerifyEmailNotice from './pages/auth/VerifyEmailNotice';
import VerifyEmailOtp from './pages/auth/VerifyEmailOtp';
import ProfileSetup from './pages/talent/ProfileSetup';
import TalentDashboard from './pages/talent/TalentDashboard';
import ViewProfile from './pages/talent/ViewProfile';
import PublicTalentProfile from './pages/talent/PublicTalentProfile';
import BrowseTalents from './pages/talent/BrowseTalents';
import Home from './pages/Home';
import Header from './components/Header';
import Footer from './components/Footer';
import RecruiterProfileSetup from './pages/recruiter/RecruiterProfileSetup';
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import PostJob from './pages/recruiter/post-job/PostJob';
import ManageJobs from './pages/recruiter/ManageJobs';
import EditJob from './pages/recruiter/EditJob';
import JobApplications from './pages/recruiter/JobApplications';
import ApplicationDetails from './pages/recruiter/ApplicationDetails';
import PublicJobPage from './pages/jobs/PublicJobPage';
import BrowseJobs from './pages/jobs/BrowseJobs';
import BlogsPage from './pages/BlogsPage';
import BlogDetailsPage from './pages/BlogDetailsPage';
import MyApplications from './pages/talent/MyApplications';
import ShortlistedApplicants from './pages/talent/ShortlistedApplicants';
import MyJobInvitations from './pages/talent/MyJobInvitations';
import MatchingJobs from './pages/talent/MatchingJobs';
import MySubscriptionPlan from './pages/talent/MySubscriptionPlan';
import SubscriptionPlans from './pages/SubscriptionPlans';
import AboutUs from './pages/AboutUs';
import TermsOfService from './pages/TermsOfService';
import PrivacyPolicy from './pages/PrivacyPolicy';
import ContactUs from './pages/ContactUs';
import FAQ from './pages/FAQ';
import CastBags from './pages/recruiter/CastBags';
import CastBagFeedbacks from './pages/recruiter/CastBagFeedbacks';
import Favourites from './pages/recruiter/Favourites';
import SentInvitations from './pages/recruiter/SentInvitations';
import PublicJobInvitation from './pages/jobs/PublicJobInvitation';
import PublicCastBag from './pages/PublicCastBag';
import AdminLogin from './pages/admin/AdminLogin';
import AdminHome from './pages/admin/AdminHome';
import AdminLayout from './pages/admin/AdminLayout';
import ManageTalents from './pages/admin/ManageTalents';
import ManageCompanies from './pages/admin/ManageCompanies';
import AdminManageJobs from './pages/admin/ManageJobs';
import ManageContracts from './pages/admin/ManageContracts';
import CreateContract from './pages/admin/CreateContract';
import ContractDetails from './pages/admin/ContractDetails';
import JobPaymentDetails from './pages/admin/JobPaymentDetails';
import AdminJobApplications from './pages/admin/AdminJobApplications';
import AdminJobEdit from './pages/admin/AdminJobEdit';
import TalentSubscription from './pages/admin/TalentSubscription';
import Report from './pages/admin/Report';
import ManageWork from './pages/admin/ManageWork';
import ManageBlogs from './pages/admin/ManageBlogs';
import WorksPage from './pages/WorksPage';
import ManageLanguage from './pages/admin/ManageLanguage';
import ManageNationality from './pages/admin/ManageNationality';
import ManageEthnicity from './pages/admin/ManageEthnicity';
import ManageCategory from './pages/admin/ManageCategory';
import ManageCity from './pages/admin/ManageCity';
import ManageCountry from './pages/admin/ManageCountry';
import ManageTemplates from './pages/admin/ManageTemplates';
import TemplateEdit from './pages/admin/TemplateEdit';
import ManageSubAdmins from './pages/admin/ManageSubAdmins';
import ManageCms from './pages/admin/ManageCms';
import CmsEdit from './pages/admin/CmsEdit';

// Placeholder dashboard pages (we'll build these next)

const Unauthorized = () => <div><h1>Unauthorized</h1></div>;

function App() {
  const { isAuthenticated, user } = useAuthStore();
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <div id="app-root" className="flex min-h-screen flex-col bg-white text-neutral-900 selection:bg-amber-400 selection:text-neutral-950">
      {!isAdminRoute && <Header />}
      <main className="flex-grow">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={!isAuthenticated ? <Login /> : (user?.role === 'ADMIN' ? <Navigate to="/admin" /> : (!user?.isEmailVerified ? <Navigate to="/verify-email-otp" /> : <Navigate to={`/dashboard/${user?.role?.toLowerCase()}`} />))} />
          <Route path="/signup/talent" element={!isAuthenticated ? <Signup /> : (!user?.isEmailVerified ? <Navigate to="/verify-email-otp" /> : <Navigate to="/dashboard/talent" />)} />
          <Route path="/signup/recruiter" element={!isAuthenticated ? <Signup /> : (!user?.isEmailVerified ? <Navigate to="/verify-email-otp" /> : <Navigate to="/dashboard/recruiter" />)} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/verify-email-otp" element={<VerifyEmailOtp />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          <Route path="/talent/:username" element={<PublicTalentProfile />} />
          <Route path="/browse-talents" element={<BrowseTalents />} />
          <Route path="/browse-jobs" element={<BrowseJobs />} />
          <Route path="/blogs" element={<BlogsPage />} />
          <Route path="/work" element={<WorksPage />} />
          <Route path="/blogs/:blogId" element={<BlogDetailsPage />} />
          <Route path="/subscription-plans" element={<SubscriptionPlans />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/jobs/:jobId" element={<PublicJobPage />} />
          <Route path="/invitation/:jobId" element={<PublicJobInvitation />} />
          <Route path="/cast-bag/:token" element={<PublicCastBag />} />

          {/* Admin routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} redirectTo="/admin/login" />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminHome />} />
              <Route path="/admin/talents" element={<ManageTalents />} />
              <Route path="/admin/talents/:id/subscription" element={<TalentSubscription />} />
              <Route path="/admin/companies" element={<ManageCompanies />} />
              <Route path="/admin/jobs" element={<AdminManageJobs />} />
              <Route path="/admin/contracts" element={<ManageContracts />} />
              <Route path="/admin/contracts/create" element={<CreateContract />} />
              <Route path="/admin/contracts/:id" element={<ContractDetails />} />
              <Route path="/admin/jobs/:id/payment" element={<JobPaymentDetails />} />
              <Route path="/admin/jobs/:id/applications" element={<AdminJobApplications />} />
              <Route path="/admin/jobs/:id/edit" element={<AdminJobEdit />} />
              <Route path="/admin/work" element={<ManageWork />} />
              <Route path="/admin/blogs" element={<ManageBlogs />} />
              <Route path="/admin/language" element={<ManageLanguage />} />
              <Route path="/admin/nationality" element={<ManageNationality />} />
              <Route path="/admin/ethnicity" element={<ManageEthnicity />} />
              <Route path="/admin/category" element={<ManageCategory />} />
              <Route path="/admin/city" element={<ManageCity />} />
              <Route path="/admin/country" element={<ManageCountry />} />
              <Route path="/admin/templates" element={<ManageTemplates />} />
              <Route path="/admin/templates/:key/edit" element={<TemplateEdit />} />
              <Route path="/admin/cms" element={<ManageCms />} />
              <Route path="/admin/cms/:key/edit" element={<CmsEdit />} />
              <Route path="/admin/report" element={<Report />} />
              <Route path="/admin/sub-admins" element={<ManageSubAdmins />} />
            </Route>
          </Route>

          {/* Protected routes */}
          <Route element={<ProtectedRoute allowedRoles={['TALENT']} />}>
            <Route path="/dashboard/talent" element={<TalentDashboard />} />
            <Route path="/dashboard/talent/profile-setup" element={<ProfileSetup />} />
            <Route path="/dashboard/talent/profile" element={<ViewProfile />} />
            <Route path="/dashboard/talent/applications" element={<MyApplications />} />
            <Route path="/dashboard/talent/applications/shortlisted/:roleId" element={<ShortlistedApplicants />} />
            <Route path="/dashboard/talent/my-invitations" element={<MyJobInvitations />} />
            <Route path="/dashboard/talent/matching-jobs" element={<MatchingJobs />} />
            <Route path="/dashboard/talent/subscription" element={<MySubscriptionPlan />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['RECRUITER']} />}>
            <Route path="/dashboard/recruiter" element={<RecruiterDashboard />} />
            <Route path="/dashboard/recruiter/profile-setup" element={<RecruiterProfileSetup />} /> 
            <Route path="/dashboard/recruiter/post-job" element={<PostJob />} />
            <Route path="/dashboard/recruiter/jobs" element={<ManageJobs />} />
            <Route path="/dashboard/recruiter/jobs/:jobId/edit" element={<EditJob />} />
            <Route path="/dashboard/recruiter/cast-bags" element={<CastBags />} />
            <Route path="/dashboard/recruiter/cast-bags/:bagId/feedbacks" element={<CastBagFeedbacks />} />
            <Route path="/dashboard/recruiter/favourites" element={<Favourites />} />
            <Route path="/dashboard/recruiter/sent-invitations" element={<SentInvitations />} />
            <Route path="/dashboard/recruiter/jobs/:jobId/applications" element={<JobApplications />} />
            <Route path="/dashboard/recruiter/applications/:applicationId" element={<ApplicationDetails />} />
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
    </div>
  );
}

export default App;
