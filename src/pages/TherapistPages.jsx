import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, UsersRound } from "lucide-react";
import WorkspaceShell from "@/components/layout/WorkspaceShell";
import TherapistAppointmentAction from "@/components/forms/TherapistAppointmentAction";
import SessionSummaryForm from "@/components/forms/SessionSummaryForm";

function useTherapistData() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const load = () => fetch("/api/data/therapist", { credentials: "same-origin" }).then(async (r) => { const json = await r.json(); if (!r.ok) throw new Error(json.error || "Could not load therapist data."); return json; }).then((json) => { if (active) { setData(json); setError(""); setLoading(false); } }).catch((e) => { if (active) { setError(e.message); setLoading(false); } });
    load(); window.addEventListener("mindease:data-changed", load);
    return () => { active = false; window.removeEventListener("mindease:data-changed", load); };
  }, []);
  return { data, error, loading };
}

function Loading({ error }) { return <div className="route-loading" role="status">{error || "Loading your therapist workspace…"}</div>; }
function safeTimezone(timezone) { try { new Intl.DateTimeFormat("en-US", { timeZone: timezone || "UTC" }); return timezone || "UTC"; } catch { return "UTC"; } }
function dayKey(value, timezone) { const parts = new Intl.DateTimeFormat("en-US", { timeZone: safeTimezone(timezone), year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(value)); const p = Object.fromEntries(parts.map((part) => [part.type, part.value])); return `${p.year}-${p.month}-${p.day}`; }
function patientLabel(appointment, data) { const patient = data.patientById?.[String(appointment.patientId)]; return { name: patient?.name || appointment.anonymousName, username: patient?.username || "" }; }
function AppointmentCard({ appointment, data, request = false }) {
  const patient = patientLabel(appointment, data);
  const phone = appointment.status === "confirmed" && appointment.sharePhoneWithTherapist ? data.phoneByPatientId?.[String(appointment.patientId)] : "";
  const start = new Date(appointment.startsAt).getTime();
  const now = Date.now();
  const ended = new Date(appointment.endsAt).getTime() <= now;
  const chatOpen = appointment.status === "confirmed" && start <= now;
  return <article className="therapist-appointment"><div className="therapist-appointment-main"><div className="therapist-appointment-heading"><span className="patient-avatar-small"><UsersRound size={16}/></span><div><h3>{patient.name}</h3><p>{patient.username ? `@${patient.username} · ` : ""}{new Date(appointment.startsAt).toLocaleString()} · {appointment.durationMinutes} min</p></div></div><span className={`status-pill status-${appointment.status}`}>{appointment.status}</span>{appointment.patientNote && <div className="patient-request-note"><strong>Patient&apos;s note</strong><p>{appointment.patientNote}</p></div>}{phone && <p className="patient-call-contact">Patient shared a call number: <a href={`tel:${phone}`}>{phone}</a></p>}</div><div className="therapist-appointment-actions">{request ? <><Link className="text-action" to={`/consultation/${appointment._id}`}>Review request &amp; patient details</Link><TherapistAppointmentAction appointmentId={appointment._id} status="confirmed" label="Accept request"/><TherapistAppointmentAction appointmentId={appointment._id} status="rejected" label="Decline" variant="secondary"/></> : <><Link className="workspace-submit" to={`/consultation/${appointment._id}`}>{ended ? "View session" : chatOpen ? "Open private chat" : "View session details"} <ArrowRight size={14}/></Link>{ended && <TherapistAppointmentAction appointmentId={appointment._id} status="completed" label="Complete session" variant="secondary"/>}</>}</div>{!request && (appointment.status === "completed" || ended) && <SessionSummaryForm appointmentId={appointment._id}/>}</article>;
}

function SessionCalendar({ appointments, timezone, data }) {
  const [month, setMonth] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1); });
  const [selected, setSelected] = useState(() => dayKey(new Date(), timezone));
  const dates = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    return [...Array(offset).fill(null), ...Array.from({ length: new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate() }, (_, i) => i + 1)];
  }, [month]);
  const sessions = appointments.filter((a) => dayKey(a.startsAt, timezone) === selected);
  const selectedDate = new Date(`${selected}T12:00:00`);
  return <section className="workspace-card therapist-calendar-card"><div className="therapist-panel-heading"><div><span className="workspace-kicker">YOUR CALENDAR</span><h2>Session calendar</h2></div><CalendarDays size={18}/></div><div className="therapist-calendar-month"><button type="button" aria-label="Previous month" onClick={() => setMonth((value) => new Date(value.getFullYear(), value.getMonth() - 1, 1))}><ChevronLeft size={16}/></button><strong>{month.toLocaleDateString([], { month: "long", year: "numeric" })}</strong><button type="button" aria-label="Next month" onClick={() => setMonth((value) => new Date(value.getFullYear(), value.getMonth() + 1, 1))}><ChevronRight size={16}/></button></div><div className="therapist-calendar-grid">{["M", "T", "W", "T", "F", "S", "S"].map((day, i) => <span className="therapist-calendar-weekday" key={`${day}${i}`}>{day}</span>)}{dates.map((day, i) => { if (!day) return <span key={`blank-${i}`}/>; const key = dayKey(new Date(month.getFullYear(), month.getMonth(), day, 12), timezone); const count = appointments.filter((a) => dayKey(a.startsAt, timezone) === key).length; return <button type="button" key={day} className={`${selected === key ? "is-selected" : ""} ${count ? "has-sessions" : ""}`} onClick={() => setSelected(key)}><span>{day}</span>{count > 0 && <i>{count}</i>}</button>; })}</div><div className="therapist-calendar-day-heading"><strong>{selectedDate.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" })}</strong><span>{sessions.length} session{sessions.length === 1 ? "" : "s"}</span></div>{sessions.length ? <div className="therapist-calendar-list">{sessions.map((a) => <Link className="therapist-calendar-session" to={`/consultation/${a._id}`} key={a._id}><span><strong>{patientLabel(a, data).name}</strong><small>{new Date(a.startsAt).toLocaleTimeString([], { timeZone: safeTimezone(timezone), hour: "2-digit", minute: "2-digit" })} · {a.durationMinutes} min</small></span><ChevronRight size={14}/></Link>)}</div> : <p className="empty-copy">No accepted patients on this date.</p>}</section>;
}

export function TherapistRequestsPage() {
  const { data, loading, error } = useTherapistData();
  if (loading || error) return <Loading error={error}/>;
  const requests = data.appointments.filter((a) => a.status === "pending");
  return <WorkspaceShell therapistNav activePath="/therapist/requests" title="New requests" subtitle="Review each request and the details a patient chose to share."><section className="workspace-card therapist-dashboard-panel"><div className="therapist-panel-heading"><div><span className="workspace-kicker">NEEDS YOUR REVIEW</span><h2>Consultation requests</h2></div><span className="therapist-count-badge">{requests.length}</span></div>{requests.length ? <div className="entry-list">{requests.map((a) => <AppointmentCard key={a._id} appointment={a} data={data} request/>)}</div> : <div className="therapist-empty-state"><span className="therapist-empty-icon"><UsersRound size={20}/></span><h3>You&apos;re all caught up</h3><p>New consultation requests will appear here.</p></div>}</section></WorkspaceShell>;
}

export function TherapistSessionsPage() {
  const { data, loading, error } = useTherapistData();
  if (loading || error) return <Loading error={error}/>;
  const sessions = data.appointments.filter((a) => a.status === "confirmed").sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  return <WorkspaceShell therapistNav activePath="/therapist/sessions" title="Accepted sessions" subtitle="See your scheduled patients, open session chats, and complete finished consultations."><div className="therapist-sessions-layout"><section className="workspace-card therapist-dashboard-panel"><div className="therapist-panel-heading"><div><span className="workspace-kicker">YOUR CALENDAR</span><h2>Accepted sessions</h2></div><span className="therapist-count-badge calm-count">{sessions.length}</span></div>{sessions.length ? <div className="entry-list">{sessions.map((a) => <AppointmentCard key={a._id} appointment={a} data={data}/>)}</div> : <div className="therapist-empty-state"><span className="therapist-empty-icon"><CalendarDays size={20}/></span><h3>No accepted sessions yet</h3><p>Once you accept a request, it will appear here.</p></div>}</section><SessionCalendar appointments={sessions} timezone={data.user.timezone} data={data}/></div></WorkspaceShell>;
}

export function TherapistPage() {
  const { data, loading, error } = useTherapistData();
  if (loading || error) return <Loading error={error}/>;
  const accepted = data.appointments.filter((a) => a.status === "confirmed");
  const pending = data.appointments.filter((a) => a.status === "pending");
  const history = data.appointments.filter((a) => ["completed", "cancelled", "rejected"].includes(a.status));
  const today = dayKey(new Date(), data.user.timezone);
  const todaysSessions = accepted.filter((a) => dayKey(a.startsAt, data.user.timezone) === today).sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  const profile = data.profile;
  const name = profile?.publicName || data.user.name;
  return <WorkspaceShell therapistNav title="Therapist dashboard" subtitle="A clear view of today&apos;s schedule, requests, and patient conversations."><div className="therapist-dashboard"><section className="therapist-welcome-panel"><div className="therapist-welcome-copy"><span className="therapist-welcome-kicker">YOUR PRACTICE</span><div className="therapist-welcome-person"><span className="therapist-avatar-large">{name.slice(0, 1).toUpperCase()}</span><div><h2>Welcome, {name}</h2><p>{profile?.specialization || "Complete your public profile to introduce your practice."}</p></div></div><div className="therapist-welcome-actions"><Link className="therapist-light-button" to="/therapist/profile">Manage public profile <ArrowRight size={14}/></Link><Link className="therapist-quiet-link" to="/messages">Patient chats</Link></div></div><div className={`therapist-booking-status ${profile?.acceptingBookings && profile?.specialization ? "is-open" : "is-paused"}`}><span/><div><strong>{profile?.acceptingBookings && profile?.specialization ? "Accepting requests" : "Profile needs attention"}</strong><small>{profile?.acceptingBookings && profile?.specialization ? "Your listing is visible to patients" : "Complete your profile or turn bookings on"}</small></div></div></section><div className="therapist-metrics"><Link className="therapist-metric-card" to="/therapist/requests"><span className="therapist-metric-icon metric-pending"><UsersRound size={18}/></span><div><small>New requests</small><strong>{pending.length}</strong></div><ArrowRight size={15}/></Link><Link className="therapist-metric-card" to="/therapist/sessions"><span className="therapist-metric-icon metric-sessions"><CalendarDays size={18}/></span><div><small>Accepted sessions</small><strong>{accepted.length}</strong></div><ArrowRight size={15}/></Link></div><section className="workspace-card therapist-dashboard-panel today-schedule"><div className="therapist-panel-heading"><div><span className="workspace-kicker">TODAY&apos;S SCHEDULE</span><h2>Today&apos;s sessions</h2></div><span className="therapist-count-badge calm-count">{todaysSessions.length}</span></div>{todaysSessions.length ? <div className="entry-list">{todaysSessions.map((a) => <AppointmentCard key={a._id} appointment={a} data={data}/>)}</div> : <div className="therapist-empty-state"><span className="therapist-empty-icon"><CalendarDays size={20}/></span><h3>No sessions scheduled today</h3><p>Accepted sessions on other dates remain available in your calendar.</p></div>}</section><div className="therapist-dashboard-grid"><SessionCalendar appointments={accepted} timezone={data.user.timezone} data={data}/><section className="workspace-card therapist-history-card"><div className="therapist-panel-heading"><div><span className="workspace-kicker">PAST CONSULTATIONS</span><h2>Session history</h2></div></div>{history.length ? <div className="entry-list">{history.map((a) => <AppointmentCard key={a._id} appointment={a} data={data}/>)}</div> : <p className="empty-copy">Completed, cancelled, and declined appointments will appear here.</p>}</section></div></div></WorkspaceShell>;
}
