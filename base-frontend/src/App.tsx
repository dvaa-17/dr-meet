import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './portals/patient/components/Layout';
import Home from './portals/patient/pages/Home';
import ReceptionDashboard from './portals/reception/pages/Dashboard';
import ReceptionPatientDetails from './portals/reception/pages/PatientDetails';
import { NewAppointment } from './portals/reception/pages/NewAppointment';
import ReceptionRegisterPatient from './portals/reception/pages/RegisterPatient';
import ReceptionStaffAvailability from './portals/reception/pages/StaffAvailability';
import ReceptionHistory from './portals/reception/pages/History';
import ShopHome from './portals/shop/pages/Home';
import Login from './shared/pages/Login';
import Onboarding from './shared/pages/Onboarding';
import Prescriptions from './portals/patient/pages/Prescriptions';
import Appointments from './portals/patient/pages/Appointments';
import Calendar from './portals/patient/pages/Calendar';
import MedicineTracking from './portals/patient/pages/MedicineTracking';
import DosDonts from './portals/patient/pages/DosDonts';
import GrowthMeter from './portals/patient/pages/GrowthMeter';
import Invoices from './portals/patient/pages/Invoices';
import Account from './portals/patient/pages/Account';
import Settings from './portals/patient/pages/Settings';
import Hydration from './portals/patient/pages/Hydration';
import Activity from './portals/patient/pages/Activity';
import TimelineDetail from './portals/patient/pages/TimelineDetail';
import HealthProfileDetail from './portals/patient/pages/HealthProfileDetail';
import PersonalInfoDetail from './portals/patient/pages/PersonalInfoDetail';
import AppSettingsDetail from './portals/patient/pages/AppSettingsDetail';
import PatientAppointmentDetail from './portals/patient/pages/AppointmentDetail';

import ThemeProvider from './components/ThemeProvider';
import PreExaminerLayout from './portals/pre-examiner/components/Layout';
import PreExaminerQueue from './portals/pre-examiner/pages/QueueManagement';
import PreExaminerLogin from './portals/pre-examiner/pages/Login';
import PreExaminerEditProfile from './portals/pre-examiner/pages/EditProfile';
import ReceptionLayout from './portals/reception/components/Layout';
import ReceptionLogin from './portals/reception/pages/Login';
import DoctorLayout from './portals/doctor/components/Layout';
import DoctorDashboard from './portals/doctor/pages/Dashboard';
import DoctorConsultation from './portals/doctor/pages/Consultation';
import DoctorLogin from './portals/doctor/pages/Login';
import AllAppointments from './portals/reception/pages/AllAppointments';
import AppointmentDetail from './portals/reception/pages/AppointmentDetail';
import PatientRecords from './portals/reception/pages/PatientRecords';
import DoctorFinances from './portals/doctor/pages/Finances';
import AllTransactions from './portals/doctor/pages/AllTransactions';
import DoctorAnalytics from './portals/doctor/pages/Analytics';
import Predictions from './shared/pages/Predictions';
import PatientLogin from './portals/patient/pages/Login';
import ProtectedRoute from './shared/components/ProtectedRoute';
import ReceptionEditProfile from './portals/reception/pages/EditProfile';
import DoctorProfile from './portals/doctor/pages/Profile';
import PatientFinanceDetail from './portals/doctor/pages/PatientFinanceDetail';

import { Toaster } from 'react-hot-toast';
import { ViewProvider } from './contexts/ViewContext';

function App() {
  return (
    <ThemeProvider>
      <ViewProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#ffffff',
              color: '#1f2937',
              padding: '16px',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e7eb',
              fontSize: '14px',
              fontWeight: '500',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#ffffff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff',
              },
            },
          }}
        />
        <Router>
          <Routes>
            {/* Auth Route */}
            <Route path="/" element={
              (() => {
                const token = localStorage.getItem('dr_meet_token');
                const userStr = localStorage.getItem('dr_meet_user');
                
                const isValid = token && userStr && 
                               token !== 'undefined' && token !== 'null' && 
                               userStr !== 'undefined' && userStr !== 'null';

                if (isValid) {
                  try {
                    const user = JSON.parse(userStr);
                    return <Navigate to={`/${user.role}`} replace />;
                  } catch {
                    return <Navigate to="/login" replace />;
                  }
                }
                return <Navigate to="/login" replace />;
              })()
            } />
            <Route path="/login" element={<Login />} />
            <Route path="/onboarding" element={<Onboarding />} />

            {/* Patient Portal Routes */}
            <Route
              path="/patient/*"
              element={
                <ProtectedRoute role="patient">
                  <Layout>
                    <Routes>
                      <Route index element={<Home />} />
                      <Route path="prescriptions" element={<Prescriptions />} />
                      <Route path="appointments" element={<Appointments />} />
                      <Route path="calendar" element={<Calendar />} />
                      <Route path="medicine-tracking" element={<MedicineTracking />} />
                      <Route path="dos-donts" element={<DosDonts />} />
                      <Route path="growth-meter" element={<GrowthMeter />} />
                      <Route path="invoices" element={<Invoices />} />
                      <Route path="account" element={<Account />} />
                      <Route path="settings" element={<Settings />} />
                      <Route path="hydration" element={<Hydration />} />
                      <Route path="activity" element={<Activity />} />
                      <Route path="timeline/:id" element={<TimelineDetail />} />
                      <Route path="health-profile" element={<HealthProfileDetail />} />
                      <Route path="personal-info" element={<PersonalInfoDetail />} />
                      <Route path="app-settings" element={<AppSettingsDetail />} />
                      <Route path="appointments/:id" element={<PatientAppointmentDetail />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route path="/patient/login" element={<PatientLogin />} />

            {/* Reception Portal Routes */}
            <Route path="/reception/login" element={<ReceptionLogin />} />

            <Route
              path="/reception/*"
              element={
                <ProtectedRoute role="reception">
                  <ReceptionLayout>
                    <Routes>
                      <Route index element={<ReceptionDashboard />} />
                      <Route path="patient/:id" element={<ReceptionPatientDetails />} />
                      <Route path="appointment/:id" element={<AppointmentDetail />} />
                      <Route path="patient/:id/records" element={<PatientRecords />} />
                      <Route path="new-appointment" element={<NewAppointment />} />
                      <Route path="register-patient" element={<ReceptionRegisterPatient />} />
                      <Route path="staff-availability" element={<ReceptionStaffAvailability />} />
                      <Route path="all-appointments" element={<AllAppointments />} />
                      <Route path="appointments" element={<AllAppointments />} />
                      <Route path="history" element={<ReceptionHistory />} />
                      <Route path="predictions" element={<Predictions />} />
                      <Route path="edit-profile" element={<ReceptionEditProfile />} />
                    </Routes>
                  </ReceptionLayout>
                </ProtectedRoute>
              }
            />

            {/* Shop Portal Routes */}
            <Route path="/shop/*" element={<ShopHome />} />

            {/* Pre-Examiner Portal Routes */}
            <Route path="/pre-examiner/login" element={<PreExaminerLogin />} />
            <Route
              path="/pre-examiner/*"
              element={
                <ProtectedRoute role="pre-examiner">
                  <PreExaminerLayout>
                    <Routes>
                      <Route index element={<PreExaminerQueue />} />
                      <Route path="edit-profile" element={<PreExaminerEditProfile />} />
                    </Routes>
                  </PreExaminerLayout>
                </ProtectedRoute>
              }
            />

            {/* Doctor Portal Routes */}
            <Route path="/doctor/login" element={<DoctorLogin />} />
            <Route
              path="/doctor/*"
              element={
                <ProtectedRoute role="doctor">
                  <DoctorLayout>
                    <Routes>
                      <Route index element={<DoctorDashboard />} />
                      <Route path="finances" element={<DoctorFinances />} />
                      <Route path="finances/all" element={<AllTransactions />} />
                      <Route path="analytics" element={<DoctorAnalytics />} />
                      <Route path="predictions" element={<Predictions />} />
                      <Route path="patient-finance/:patientId" element={<PatientFinanceDetail />} />
                      <Route path="consultation/:id" element={<DoctorConsultation />} />
                      <Route path="profile" element={<DoctorProfile />} />
                    </Routes>
                  </DoctorLayout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
      </ViewProvider>
    </ThemeProvider>
  );
}

export default App;
