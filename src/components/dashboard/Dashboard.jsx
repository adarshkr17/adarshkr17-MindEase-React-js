"use client";

import { useState } from "react";
import Link from "@/components/ui/RouterLink";
import {
  BookOpen, ChevronLeft, ChevronRight, Heart,
  MessageCircle, MoreHorizontal, Paperclip, Settings,
  Shield, Bell, Sparkles, Wind, UserRound, Play, Check,
} from "lucide-react";
import PatientSidebar from "@/components/layout/PatientSidebar";

const sampleMoodSeries = {
  Week: [["16 Aug", 56], ["17 Aug", 50], ["18 Aug", 52], ["19 Aug", 72], ["20 Aug", 34], ["21 Aug", 39], ["22 Aug", 26]],
  Month: [["1-4", 45], ["5-8", 62], ["9-12", 52], ["13-16", 70], ["17-20", 38], ["21-24", 56], ["25-28", 32]],
  Year: [["Jan", 44], ["Feb", 52], ["Mar", 62], ["Apr", 48], ["May", 68], ["Jun", 40], ["Jul", 57]],
};

function chartSeries(entries, period, today) {
  const now = new Date(today);
  const buckets = [];
  if (period === "Week") {
    for (let offset = 6; offset >= 0; offset--) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
      buckets.push({ key: date.toDateString(), label: date.toLocaleDateString("en", { day: "numeric", month: "short" }) });
    }
  } else if (period === "Month") {
    for (let offset = 6; offset >= 0; offset--) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset * 4);
      const end = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 4);
      buckets.push({ start: date, end, label: `${date.getDate()}-${date.getDate() + 3}` });
    }
  } else {
    for (let offset = 6; offset >= 0; offset--) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      buckets.push({ year: date.getFullYear(), month: date.getMonth(), label: date.toLocaleDateString("en", { month: "short" }) });
    }
  }
  return buckets.map((bucket) => {
    const values = entries.filter((entry) => {
      const date = new Date(entry.recorded_at);
      if (period === "Week") return date.toDateString() === bucket.key;
      if (period === "Month") return date >= bucket.start && date < bucket.end;
      return date.getMonth() === bucket.month && date.getFullYear() === bucket.year;
    }).map((entry) => Number(entry.mood_score) * 10);
    return { day: bucket.label, value: values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0, count: values.length };
  });
}

function StatCard({ title, value, badge, description }) {
  return <section className="well-card stat-card"><h2>{title}</h2><div className="stat-number">{value}<span className="change blue-change">{badge}</span></div><p>{description}</p></section>;
}

function MoodChart({ entries, connected, today }) {
  const [period, setPeriod] = useState("Week");
  const series = connected ? chartSeries(entries, period, today) : sampleMoodSeries[period].map(([day, value]) => ({ day, value }));
  function selectPeriod(next) { setPeriod(next); }
  const hasData = series.some((point) => point.value > 0);
  return <section className="well-card mood-card">
    <div className="mood-heading"><div><h2>Emotional State</h2><p>Your recorded mood scores over time.</p></div><div className="period-tabs" aria-label="Chart period">{Object.keys(sampleMoodSeries).map((item) => <button type="button" key={item} onClick={() => selectPeriod(item)} className={period === item ? "active" : ""} aria-pressed={period === item}>{item}</button>)}</div></div>
    {hasData ? <div className="chart" role="img" aria-label={`${connected ? "Patient" : "Illustrative sample"} mood scores for ${period.toLowerCase()}`}><div className="y-labels"><span>100</span><span>80</span><span>60</span><span>40</span><span>20</span><span>0</span></div><div className="chart-columns">{series.map((mood) => <div className="chart-column" key={mood.day}><div className="bars"><span className="bar-hatch" style={{ height: "18%" }}/><span className="bar-main" style={{ height: `${mood.value}%` }}/><span className="bar-dots" style={{ height: `${mood.count ? Math.max(10, mood.value * 0.2) : 0}%` }}/></div><span className="chart-day">{mood.day}</span></div>)}</div></div> : <div className="data-empty chart-empty">No mood entries for this period. <Link href="/mood">Log today&apos;s mood</Link></div>}
    {!connected && <span className="demo-note">Illustrative sample - not patient data</span>}
  </section>;
}

function CalendarPanel({ today }) {
  const initialDate = new Date(today);
  const [month, setMonth] = useState(() => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));
  const [selected, setSelected] = useState(initialDate.getDate());
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const days = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  const moveMonth = (amount) => { setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1)); setSelected(null); };
  return <div className="mini-calendar"><div className="calendar-title"><button type="button" aria-label="Previous month" onClick={() => moveMonth(-1)}><ChevronLeft size={14}/></button><span>{month.toLocaleDateString("en", { month: "long", year: "numeric" })}</span><button type="button" aria-label="Next month" onClick={() => moveMonth(1)}><ChevronRight size={14}/></button></div><div className="calendar-grid">{["Mo","Tu","We","Th","Fr","Sa","Su"].map((day) => <span className="weekday" key={day}>{day}</span>)}{days.map((day, index) => day ? <button type="button" key={`${year}-${monthIndex}-${day}`} onClick={() => setSelected(day)} className={selected === day ? "chosen" : ""} aria-pressed={selected === day} aria-label={`${month.toLocaleDateString("en", { month: "long" })} ${day}, ${year}`}>{day}</button> : <span className="calendar-blank" key={`blank-${index}`}/>)}</div></div>;
}

function RightPanel({ appointments = [], records = [], connected, today }) {
  const [openPanel, setOpenPanel] = useState("");
  const toggle = (panel) => setOpenPanel((current) => current === panel ? "" : panel);
  return <aside className="right-column">
    <div className="right-toolbar">
      <button type="button" aria-label="Notifications" aria-expanded={openPanel === "notifications"} className="toolbar-icon" onClick={() => toggle("notifications")}><Bell size={16}/>{appointments.length > 0 && <i/>}</button>
      <button type="button" aria-label="Settings" aria-expanded={openPanel === "settings"} className="toolbar-icon" onClick={() => toggle("settings")}><Settings size={16}/></button>
      <button type="button" aria-label="Profile" aria-expanded={openPanel === "profile"} className="avatar profile-avatar toolbar-icon" onClick={() => toggle("profile")}><UserRound size={15}/></button>
      {openPanel && <div className="toolbar-popover" role="status"><strong>{openPanel === "notifications" ? "Notifications" : openPanel === "settings" ? "Settings" : "Profile"}</strong><span>{openPanel === "notifications" ? `${appointments.length} upcoming consultation${appointments.length === 1 ? "" : "s"}.` : openPanel === "settings" ? <Link href="/settings">Manage account settings</Link> : <Link href="/settings">View your profile</Link>}</span></div>}
    </div>
    <section className="well-card upcoming-card" id="upcoming"><h2>Upcoming</h2><CalendarPanel today={today}/>{appointments.length ? <div className="appointment-list">{appointments.slice(0, 4).map((appointment, index) => <div className="appointment" key={appointment.id}><div className={`avatar therapist-avatar avatar-${index}`}>{appointment.therapist?.public_name?.slice(0, 1) || "T"}</div><div className="appointment-info"><strong>{appointment.therapist?.public_name || "Therapist"}</strong><span>{appointment.therapist?.specialization || "Text consultation"}</span></div><div className="appointment-time"><span>{new Date(appointment.starts_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span><strong>{new Date(appointment.starts_at).toLocaleDateString([], { day: "numeric", month: "short" })}</strong></div></div>)}</div> : <div className="data-empty">{connected ? "No upcoming consultations." : "Connect your account to see appointments."}</div>}<Link href="/appointments" className="schedule-button">Schedule a new consultation</Link></section>
    <section className="well-card records-card"><h2>Records of recent sessions</h2><p>Authorized consultation summaries from your care team.</p>{records.length ? records.map((record) => <div className="record-row" key={record.id}><span className="play-icon"><Play size={12} fill="currentColor"/></span><span className="record-copy"><strong>{record.title}</strong><small>{record.appointment?.therapist?.public_name || "Your therapist"}{record.duration_minutes ? ` - ${record.duration_minutes} min` : ""}</small></span></div>) : <div className="data-empty">{connected ? "No authorized session summaries yet." : "Connect your account to see session records."}</div>}</section>
  </aside>;
}

function Exercises({ entries = [], connected }) {
  return <section className="well-card exercises-card" id="exercises"><div className="exercises-title"><div><h2>My exercises</h2><p>Practices assigned to support your wellness goals</p></div><Link href="/exercises" aria-label="Explore exercises" title="Explore exercises"><MoreHorizontal size={19}/></Link></div>
    {!entries.length ? <div className="data-empty">{connected ? <>No exercises assigned yet. <Link href="/exercises">Browse practices</Link>.</> : "Connect your account to see assigned exercises and progress."}</div> : <div className="exercise-table">{entries.map((entry) => { const exercise = entry.exercise || {}; const progress = Array.isArray(entry.progress) ? entry.progress[0] || {} : entry.progress || {}; return <div className="exercise-row" key={entry.id}><div className="exercise-name"><span className="exercise-icon"><BookOpen size={15}/></span><strong>{exercise.title || "Wellness practice"}</strong></div><div className="exercise-progress"><strong>{progress.completion_percent || 0}%</strong><span className="progress-track"><i style={{ width: `${progress.completion_percent || 0}%` }}/></span></div><span className="exercise-duration">{Math.floor((progress.minutes_spent || 0) / 60)}h {(progress.minutes_spent || 0) % 60}min</span><span className="exercise-category">{exercise.category || "Wellness"}</span><span className="exercise-meta"><BookOpen size={14}/> {progress.note_count || 0}</span><span className="exercise-meta"><Paperclip size={14}/> {progress.attachment_count || 0}</span></div>; })}</div>}
  </section>;
}

export default function Dashboard({ data = null, connected = false, today }) {
  const goals = data?.goals || [];
  const completedGoals = goals.filter((goal) => goal.completed_at).length;
  const avgProgress = goals.length ? Math.round(goals.reduce((total, goal) => total + goal.progress, 0) / goals.length) : 0;
  const appointments = (data?.appointments || []).filter((appointment) => ["pending", "confirmed"].includes(appointment.status));
  const completedSessions = data?.completedSessions || 0;
  return <div className="well-app"><PatientSidebar activePath="/dashboard"/><main className="dashboard-main"><header className="welcome-row"><div><span className="welcome-eyebrow"><Sparkles size={14}/> YOUR WELLNESS SPACE</span><h1>{data?.displayName ? `Hey, ${data.displayName}! Glad to have you back` : "Welcome back"} <span aria-hidden="true">&#128588;</span></h1></div><Link href="/settings" className="back-home">MindEase <ChevronRight size={14}/></Link></header>
    {!connected && <div className="dashboard-setup-banner"><span>Connect MongoDB Atlas to load your private wellness data.</span><div><Link href="/setup">Setup steps</Link><Link href="/login">Sign in</Link><Link href="/register">Create account</Link></div></div>}
    <div className="dashboard-grid"><div className="center-column"><div className="stats-grid">
      <StatCard title="Progress Tracking" value={connected ? String(completedGoals) : "-"} badge={connected ? `${avgProgress}% average` : "Connect account"} description={connected ? `${goals.length} wellness goal${goals.length === 1 ? "" : "s"} in progress` : "Goal progress appears when your account is connected."}/>
      <section className="well-card stat-card education-card"><h2>Educational Sources</h2><div className="stat-number">{connected ? (data?.completedResources?.length || 0) : "-"}<span className="change blue-change">{connected ? "Completed" : "Connect account"}</span></div>{connected && data?.completedResources?.length ? <ul>{data.completedResources.slice(0, 2).map((resource) => <li key={resource.resource?.title || resource.completed_at}><span><Check size={11}/></span>{resource.resource?.title || "Completed resource"}</li>)}</ul> : <p>{connected ? "Completed learning sources will show here." : "Connect your account to track learning."}</p>}</section>
      <StatCard title="Therapeutic Sessions" value={connected ? String(completedSessions) : "-"} badge={connected ? "Completed" : "Connect account"} description={connected ? "Completed text consultations" : "Completed sessions appear when connected."}/>
    </div>
      <div className="insights-row"><MoodChart entries={data?.moods || []} connected={connected} today={today}/><section className="urgent-card" id="support"><div className="urgent-icon"><Shield size={20}/><Heart size={11} fill="currentColor"/></div><h2>Urgent Support</h2><p>If you need immediate help, connect with verified crisis support in your area.</p><div className="lotus-art" aria-hidden="true">&#10047;</div><a href="https://findahelpline.com/en" target="_blank" rel="noreferrer" className="support-button">Get help now <ChevronRight size={14}/></a><span className="verified-note">Location specific - verified resources</span></section></div>
      <Exercises entries={data?.exercises || []} connected={connected}/></div><RightPanel appointments={appointments} records={data?.records || []} connected={connected} today={today}/></div><footer className="dashboard-footer"><span><Wind size={14}/> Small steps count. Take a breath.</span><span>Private space - MindEase</span></footer>
    </main>
  </div>;
}
