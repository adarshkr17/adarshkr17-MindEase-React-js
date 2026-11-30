import Link from "@/components/ui/RouterLink";
import { useLocation } from "react-router-dom";
import {
  CalendarDays, CircleHelp, Heart, LayoutDashboard, LogOut, MessageCircle,
  Settings, UserRound, UsersRound,
} from "lucide-react";
import { signOut } from "@/api/actions";

const items = [
  [LayoutDashboard, "Overview", "/therapist"],
  [UsersRound, "New requests", "/therapist/requests"],
  [CalendarDays, "Accepted sessions", "/therapist/sessions"],
  [MessageCircle, "Patient chats", "/messages"],
  [UserRound, "Public profile", "/therapist/profile"],
  [Settings, "Account settings", "/settings"],
];

export default function TherapistSidebar() {
  const { pathname } = useLocation();
  return <aside className="well-sidebar therapist-sidebar">
    <Link className="brand-mark" href="/therapist" aria-label="Therapist dashboard"><Heart size={18} fill="currentColor"/><span>+</span></Link>
    <nav className="side-nav" aria-label="Therapist navigation">
      {items.map(([Icon, label, href]) => {
        const selected = href === "/messages"
          ? pathname === "/messages" || pathname.startsWith("/consultation")
          : pathname === href;
        return <Link key={href} href={href} className={`side-link ${selected ? "selected" : ""}`} title={label} aria-label={label} aria-current={selected ? "page" : undefined}><Icon size={17}/></Link>;
      })}
    </nav>
    <div className="side-bottom"><Link className="side-link" href="/help" title="Help" aria-label="Help"><CircleHelp size={17}/></Link><form onSubmit={async (event) => { event.preventDefault(); await signOut(); window.location.assign("/login"); }}><button className="side-link" type="submit" title="Sign out" aria-label="Sign out"><LogOut size={17}/></button></form></div>
  </aside>;
}
