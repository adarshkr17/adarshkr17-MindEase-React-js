import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, UsersRound } from "lucide-react";
import WorkspaceShell from "@/components/layout/WorkspaceShell";
import MessageForm from "@/components/forms/MessageForm";
import TherapistAppointmentAction from "@/components/forms/TherapistAppointmentAction";

function usePageData(key, query = "") {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    const load = () => fetch(`/api/data/${key}${query ? `?${query}` : ""}`, { credentials: "same-origin" })
      .then(async (response) => { const json = await response.json(); if (!response.ok) throw new Error(json.error || "Could not load this page."); return json; })
      .then((json) => { if (active) { setData(json); setError(""); setLoading(false); } })
      .catch((reason) => { if (active) { setError(reason.message); setLoading(false); } });
    load();
    window.addEventListener("mindease:data-changed", load);
    return () => { active = false; window.removeEventListener("mindease:data-changed", load); };
  }, [key, query]);
  return { data, loading, error };
}

function Loading({ error }) { return <div className="route-loading" role="status">{error || "Loading your wellness space…"}</div>; }

export function MessagesPage() {
  const { data, loading, error } = usePageData("messages");
  if (loading || error) return <Loading error={error}/>;
  const isTherapist = data.user.role === "therapist";
  const appointments = isTherapist ? data.appointments.filter((a) => a.status === "confirmed") : data.appointments;
  const therapists = new Map(data.therapists.map((t) => [String(t.userId), t]));
  return <WorkspaceShell patientNav={!isTherapist} therapistNav={isTherapist} activePath="/messages" title={isTherapist ? "Patient chats" : "Private chats"} subtitle={isTherapist ? "Choose an accepted patient session to open its private conversation." : "Text conversations with your consultation partner."}>
    {appointments.length ? isTherapist ? <div className="patient-inbox-list">{appointments.map((a) => {
      const patient = data.patientById[String(a.patientId)];
      const msgs = data.messages.filter((m) => String(m.appointmentId) === String(a._id));
      const last = msgs.at(-1);
      return <Link className="patient-inbox-row" to={`/consultation/${a._id}`} key={a._id}><span className="patient-avatar-small"><UsersRound size={17}/></span><span className="patient-inbox-copy"><strong>{patient?.name || a.anonymousName}</strong><small>{patient?.username ? `@${patient.username}` : patient ? "Profile shared" : "Anonymous patient"} · {new Date(a.startsAt).toLocaleString()}</small><span>{last ? last.body : "No messages yet — open this session chat"}</span></span><span className="patient-inbox-status">{a.status}<ArrowRight size={15}/></span></Link>;
    })}</div> : <div className="thread-list">{appointments.map((a) => {
      const therapist = therapists.get(String(a.therapistId));
      const partner = therapist?.publicName || "Therapist";
      const msgs = data.messages.filter((m) => String(m.appointmentId) === String(a._id));
      return <section className="workspace-card message-thread" key={a._id}><div className="thread-heading"><div><h2>{partner}</h2><p>{therapist?.specialization || "Therapist"} · {new Date(a.startsAt).toLocaleDateString()} · {a.status}</p></div><Link className="text-action" to={`/consultation/${a._id}`}>View consultation</Link></div><div className="thread-messages">{msgs.length ? msgs.map((m) => <article className={`thread-message ${String(m.senderId) === data.user.id ? "mine" : "theirs"}`} key={m._id}><span>{String(m.senderId) === data.user.id ? "You" : partner}</span><p>{m.body}</p><small>{new Date(m.createdAt).toLocaleString()}</small></article>) : <p className="empty-copy">No messages yet. Chat opens when the accepted session starts.</p>}</div></section>;
    })}</div> : <div className="workspace-card"><h2>{isTherapist ? "No active patient chats" : "No consultation chats yet"}</h2><p className="empty-copy">{isTherapist ? "Accept a consultation request first. Accepted patients appear here, and chat opens at the scheduled start time." : "Your accepted consultation chats will appear here."}</p>{isTherapist && <Link className="text-action" to="/therapist/requests">Review new requests</Link>}</div>}
  </WorkspaceShell>;
}

export function ConsultationPage() {
  const { appointmentId } = useParams();
  const { data, loading, error } = usePageData("consultation", `id=${encodeURIComponent(appointmentId)}`);
  if (loading || error) return <Loading error={error}/>;
  const a = data.appointment;
  const isTherapist = data.user.role === "therapist";
  const partner = isTherapist ? (data.patient?.name || a.anonymousName) : data.therapist?.publicName || "Your therapist";
  const chatOpen = a.status === "confirmed" && new Date(a.startsAt).getTime() <= Date.now();
  const ended = new Date(a.endsAt).getTime() <= Date.now();
  return <WorkspaceShell patientNav={!isTherapist} therapistNav={isTherapist} activePath="/messages" title="Private text consultation" subtitle={`${partner} · ${new Date(a.startsAt).toLocaleString()} · ${a.status}`}>
    <div className="consultation-layout">
      {isTherapist && <aside className="workspace-card patient-consultation-profile"><span className="workspace-kicker">PATIENT DETAILS</span><h2>{partner}</h2>{data.patient?.username && <p>@{data.patient.username}</p>}{data.patient?.phoneNumber && a.status === "confirmed" && <p>Shared phone: <a href={`tel:${data.patient.phoneNumber}`}>{data.patient.phoneNumber}</a></p>}<p>{data.patient?.name ? "The patient chose to share their profile for this consultation." : "The patient is using their anonymous consultation profile."}</p>{a.patientNote && <div><strong>Note for you</strong><p>{a.patientNote}</p></div>}</aside>}
      <section className="workspace-card message-thread"><div className="thread-messages consultation-history">{data.messages.length ? data.messages.map((m) => <article className={`thread-message ${String(m.senderId) === data.user.id ? "mine" : "theirs"}`} key={m._id}><span>{String(m.senderId) === data.user.id ? "You" : partner}</span><p>{m.body}</p><small>{new Date(m.createdAt).toLocaleString()}</small></article>) : <p className="empty-copy">{chatOpen ? "Start the conversation when you are ready." : "No messages yet."}</p>}</div>{chatOpen ? <MessageForm appointmentId={appointmentId}/> : a.status !== "confirmed" ? <p className="empty-copy">This request is awaiting the therapist&apos;s decision. Chat opens after acceptance at the scheduled start time.</p> : <p className="empty-copy">Chat opens at {new Date(a.startsAt).toLocaleString()}.</p>}{isTherapist && a.status === "confirmed" && <div className="consultation-session-actions">{ended ? <TherapistAppointmentAction appointmentId={appointmentId} status="completed" label="Complete session"/> : <p className="form-hint">Session completion becomes available after {new Date(a.endsAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.</p>}</div>}</section>
    </div>
  </WorkspaceShell>;
}
