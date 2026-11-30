import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "@/styles/globals.css";
import {
  AppointmentsPage, DashboardPage, ExercisesPage, ForgotPage,
  GoalsPage, HelpPage, HomePage, JournalPage, LoginPage, MoodPage,
  ProgressPage, RegisterPage, ResetPage, ResourcesPage, SessionsPage, SettingsPage,
  SetupPage, TherapistProfilePage, TherapistsPage,
} from "@/pages/Pages";
import { ConsultationPage, MessagesPage } from "@/pages/MessagePages";
import { TherapistPage, TherapistRequestsPage, TherapistSessionsPage } from "@/pages/TherapistPages";

export default function App() {
  return <BrowserRouter><Routes>
    <Route path="/" element={<HomePage/>}/>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/register" element={<RegisterPage/>}/>
    <Route path="/forgot-password" element={<ForgotPage/>}/>
    <Route path="/reset-password" element={<ResetPage/>}/>
    <Route path="/setup" element={<SetupPage/>}/>
    <Route path="/help" element={<HelpPage/>}/>
    <Route path="/auth/callback" element={<Navigate to="/login" replace/>}/>
    <Route path="/therapists" element={<TherapistsPage/>}/>
    <Route path="/dashboard" element={<DashboardPage/>}/>
    <Route path="/mood" element={<MoodPage/>}/>
    <Route path="/journal" element={<JournalPage/>}/>
    <Route path="/goals" element={<GoalsPage/>}/>
    <Route path="/progress" element={<ProgressPage/>}/>
    <Route path="/sessions" element={<SessionsPage/>}/>
    <Route path="/resources" element={<ResourcesPage/>}/>
    <Route path="/exercises" element={<ExercisesPage/>}/>
    <Route path="/settings" element={<SettingsPage/>}/>
    <Route path="/appointments" element={<AppointmentsPage/>}/>
    <Route path="/messages" element={<MessagesPage/>}/>
    <Route path="/consultation/:appointmentId" element={<ConsultationPage/>}/>
    <Route path="/therapist" element={<TherapistPage/>}/>
    <Route path="/therapist/requests" element={<TherapistRequestsPage/>}/>
    <Route path="/therapist/sessions" element={<TherapistSessionsPage/>}/>
    <Route path="/therapist/profile" element={<TherapistProfilePage/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></BrowserRouter>;
}
