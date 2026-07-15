import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/Landing/LandingPage";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";

// Lazy loaded authentication views
const StudentLogin          = lazy(() => import("./pages/Student/StudentLogin"));
const StudentRegister       = lazy(() => import("./pages/Student/StudentRegister"));
const StudentForgotPassword = lazy(() => import("./pages/Student/StudentForgotPassword"));
const HRLogin               = lazy(() => import("./pages/HR/HRLogin"));
const HRRegister            = lazy(() => import("./pages/HR/HRRegister"));
const HRForgotPassword      = lazy(() => import("./pages/HR/HRForgotPassword"));
const AdminLogin            = lazy(() => import("./pages/Admin/AdminLogin"));
const AdminForgotPassword   = lazy(() => import("./pages/Admin/AdminForgotPassword"));

// Lazy loaded Student Dashboard views
const StudentDashboardLayout = lazy(() => import("./layouts/StudentDashboardLayout"));
const DashboardHome          = lazy(() => import("./pages/Student/Dashboard/DashboardHome"));
const JoinRecruitment        = lazy(() => import("./pages/Student/Dashboard/JoinRecruitment"));
const Invitations            = lazy(() => import("./pages/Student/Dashboard/Invitations"));
const Recruitments           = lazy(() => import("./pages/Student/Dashboard/Recruitments"));
const Applications           = lazy(() => import("./pages/Student/Dashboard/Applications"));
const ApplicationDetails     = lazy(() => import("./pages/Student/Dashboard/ApplicationDetails"));
const Assessments            = lazy(() => import("./pages/Student/Dashboard/Assessments"));
const MCQTest                = lazy(() => import("./pages/Student/Dashboard/MCQTest"));
const CodingChallenges       = lazy(() => import("./pages/Student/Dashboard/CodingChallenges"));
const LiveInterviews         = lazy(() => import("./pages/Student/Dashboard/LiveInterviews"));
const Meetings               = lazy(() => import("./pages/Student/Dashboard/Meetings"));
const MeetingRoom            = lazy(() => import("./pages/Shared/MeetingRoom"));
const Results                = lazy(() => import("./pages/Student/Dashboard/Results"));
const OfferLetter            = lazy(() => import("./pages/Student/Dashboard/OfferLetter"));
const Documents              = lazy(() => import("./pages/Student/Dashboard/Documents"));
const Notifications          = lazy(() => import("./pages/Student/Dashboard/Notifications"));
const Profile                = lazy(() => import("./pages/Student/Dashboard/Profile"));
const Settings               = lazy(() => import("./pages/Student/Dashboard/Settings"));

// Lazy loaded Admin Dashboard views
const AdminDashboardLayout  = lazy(() => import("./layouts/AdminDashboardLayout"));
const AdminDashboardHome    = lazy(() => import("./pages/Admin/AdminDashboardHome"));
const HRVerification        = lazy(() => import("./pages/Admin/HRVerification"));
const Organizations         = lazy(() => import("./pages/Admin/Organizations"));
const AdminUsers            = lazy(() => import("./pages/Admin/Users"));
const JobMonitoring         = lazy(() => import("./pages/Admin/JobMonitoring"));
const PlatformAnalytics     = lazy(() => import("./pages/Admin/PlatformAnalytics"));
const AIConfiguration       = lazy(() => import("./pages/Admin/AIConfiguration"));
const AdminNotifications    = lazy(() => import("./pages/Admin/AdminNotifications"));
const AuditLogs             = lazy(() => import("./pages/Admin/AuditLogs"));
const SystemHealth          = lazy(() => import("./pages/Admin/SystemHealth"));
const AdminSettings         = lazy(() => import("./pages/Admin/AdminSettings"));
const AdminProfile          = lazy(() => import("./pages/Admin/AdminProfile"));

// Lazy loaded HR Dashboard views
const HRDashboardLayout     = lazy(() => import("./layouts/HRDashboardLayout"));
const HRDashboardHome       = lazy(() => import("./pages/HR/HRDashboardHome"));
const CreateRecruitment     = lazy(() => import("./pages/HR/CreateRecruitment"));
const HRRecruitments        = lazy(() => import("./pages/HR/Recruitments"));
const RecruitmentWorkspace  = lazy(() => import("./pages/HR/RecruitmentWorkspace"));
const CandidateDatabase     = lazy(() => import("./pages/HR/CandidateDatabase"));
const HRTemplates           = lazy(() => import("./pages/HR/Templates"));
const HRNotifications       = lazy(() => import("./pages/HR/HRNotifications"));
const HRProfile             = lazy(() => import("./pages/HR/HRProfile"));
const HRSettings            = lazy(() => import("./pages/HR/HRSettings"));

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Suspense
        fallback={
          <div className="auth-loading-screen">
            <div className="auth-loading-spinner" />
            <p>Initializing Secure Session...</p>
          </div>
        }
      >
        <Routes>
          {/* Landing */}
          <Route path="/" element={<LandingPage />} />

          {/* Student Auth */}
          <Route path="/student-login"           element={<StudentLogin />} />
          <Route path="/student-register"        element={<StudentRegister />} />
          <Route path="/student-forgot-password" element={<StudentForgotPassword />} />

          {/* HR Auth */}
          <Route path="/hr-login"           element={<HRLogin />} />
          <Route path="/hr-register"        element={<HRRegister />} />
          <Route path="/hr-forgot-password" element={<HRForgotPassword />} />

          {/* Admin Auth */}
          <Route path="/admin-login"           element={<AdminLogin />} />
          <Route path="/admin-forgot-password" element={<AdminForgotPassword />} />

          {/* Student Dashboard */}
          <Route path="/student" element={<ProtectedRoute allowedRoles={["student"]} />}>
            <Route element={<StudentDashboardLayout />}>
              <Route index              element={<DashboardHome />} />
              <Route path="dashboard"   element={<DashboardHome />} />
              <Route path="join"        element={<JoinRecruitment />} />
              <Route path="invitations" element={<Invitations />} />
              <Route path="recruitments" element={<Recruitments />} />
              {/* Legacy routes kept for round access from Recruitments */}
              <Route path="applications"       element={<Applications />} />
              <Route path="applications/:id"   element={<ApplicationDetails />} />
              <Route path="assessments"        element={<Assessments />} />
              <Route path="meetings"           element={<Meetings />} />
              <Route path="interviews"         element={<LiveInterviews />} />
              <Route path="results"            element={<Results />} />
              <Route path="offer"              element={<OfferLetter />} />
              <Route path="documents"          element={<Documents />} />
              <Route path="notifications"      element={<Notifications />} />
              <Route path="profile"            element={<Profile />} />
              <Route path="settings"           element={<Settings />} />
            </Route>

            {/* Full-screen dedicated assessment routes */}
            <Route path="mcq-test"           element={<MCQTest />} />
            <Route path="coding-challenges"  element={<CodingChallenges />} />
            <Route path="code"               element={<CodingChallenges />} />
            <Route path="meeting-room/:id"   element={<MeetingRoom />} />
          </Route>

          {/* Admin Dashboard */}
          <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route element={<AdminDashboardLayout />}>
              <Route index                element={<AdminDashboardHome />} />
              <Route path="dashboard"     element={<AdminDashboardHome />} />
              <Route path="hr-verification" element={<HRVerification />} />
              <Route path="organizations" element={<Organizations />} />
              <Route path="users"         element={<AdminUsers />} />
              <Route path="jobs"          element={<JobMonitoring />} />
              <Route path="analytics"     element={<PlatformAnalytics />} />
              <Route path="ai"            element={<AIConfiguration />} />
              <Route path="notifications" element={<AdminNotifications />} />
              <Route path="audit"         element={<AuditLogs />} />
              <Route path="system-health" element={<SystemHealth />} />
              <Route path="settings"      element={<AdminSettings />} />
              <Route path="profile"       element={<AdminProfile />} />
            </Route>
          </Route>

          {/* HR Dashboard */}
          <Route path="/hr" element={<ProtectedRoute allowedRoles={["hr"]} />}>
            <Route element={<HRDashboardLayout />}>
              <Route index                        element={<HRDashboardHome />} />
              <Route path="dashboard"             element={<HRDashboardHome />} />
              <Route path="create-recruitment"    element={<CreateRecruitment />} />
              <Route path="recruitments"          element={<HRRecruitments />} />
              <Route path="recruitments/:id"      element={<RecruitmentWorkspace />} />
              <Route path="candidates"            element={<CandidateDatabase />} />
              <Route path="templates"             element={<HRTemplates />} />
              <Route path="notifications"         element={<HRNotifications />} />
              <Route path="profile"               element={<HRProfile />} />
              <Route path="settings"              element={<HRSettings />} />
            </Route>
            <Route path="meeting-room/:id"      element={<MeetingRoom />} />
          </Route>
        </Routes>
      </Suspense>
    </AuthProvider>
  </Router>
);
}
