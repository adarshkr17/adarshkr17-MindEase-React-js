"use client";

import Link from "@/components/ui/RouterLink";
import { useLocation } from "react-router-dom";
import {
  BookOpen, CalendarDays, ChartNoAxesCombined, CircleHelp, Heart, LayoutGrid,
  LogOut, MessageCircle, Settings, Stethoscope, UserRound, Wind, NotebookPen, Target, Dumbbell,
} from "lucide-react";
import { signOut } from "@/api/actions";

const items = [
  [LayoutGrid, "Dashboard", "/dashboard"],
  [Wind, "Mood tracking", "/mood"],
  [CalendarDays, "Appointments", "/appointments"],
  [MessageCircle, "Messages", "/messages"],
  [ChartNoAxesCombined, "Progress", "/progress"],
  [Stethoscope, "Find a therapist", "/therapists"],
  [BookOpen, "Learning resources", "/resources"],
  [NotebookPen, "Private journal", "/journal"],
  [Target, "Wellness goals", "/goals"],
  [Dumbbell, "Exercises", "/exercises"],
  [UserRound, "Session records", "/sessions"],
  [Settings, "Profile and settings", "/settings"],
];

export default function PatientSidebar({ activePath }) {
  const pathname = useLocation().pathname;
  const currentPath = activePath || pathname;
  return <aside className="well-sidebar patient-sidebar">
    <Link className="brand-mark" href="/dashboard" aria-label="MindEase dashboard"><Heart size={18} fill="currentColor"/><span>+</span></Link>
    <nav className="side-nav" aria-label="Patient navigation">
      {items.map(([Icon, label, href]) => {
        const selected = href === currentPath || (href === "/messages" && currentPath?.startsWith("/consultation"));
        return <Link key={href} href={href} className={`side-link ${selected ? "selected" : ""}`} title={label} aria-label={label} aria-current={selected ? "page" : undefined}><Icon size={17}/></Link>;
      })}
    </nav>
    <div className="side-bottom"><Link className={`side-link ${currentPath === "/help" ? "selected" : ""}`} href="/help" title="Help" aria-label="Help"><CircleHelp size={17}/></Link><form onSubmit={async (event) => { event.preventDefault(); await signOut(); window.location.assign("/login"); }}><button className="side-link" type="submit" title="Sign out" aria-label="Sign out"><LogOut size={17}/></button></form></div>
  </aside>;
}
