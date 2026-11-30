import Link from "@/components/ui/RouterLink";
import { ArrowLeft, Heart } from "lucide-react";
import PatientSidebar from "@/components/layout/PatientSidebar";
import TherapistSidebar from "@/components/layout/TherapistSidebar";

export default function WorkspaceShell({ title, subtitle, children, actions, patientNav = false, therapistNav = false, activePath }) {
  const showSidebar = patientNav || therapistNav;
  const homeHref = therapistNav ? "/therapist" : patientNav ? "/dashboard" : "/";
  return <main className={`workspace-page ${showSidebar ? "workspace-with-sidebar" : ""}`}>{patientNav ? <PatientSidebar activePath={activePath}/> : therapistNav ? <TherapistSidebar/> : null}<div className="workspace-frame"><header className="workspace-header"><Link href={homeHref} className="workspace-brand"><Heart size={18} fill="currentColor"/> MindEase</Link><Link href={homeHref} className="workspace-back"><ArrowLeft size={15}/> {therapistNav ? "Workspace" : patientNav ? "Dashboard" : "Home"}</Link></header><div className="workspace-content"><div className="workspace-title"><div><p className="workspace-kicker">YOUR WELLNESS SPACE</p><h1>{title}</h1><p>{subtitle}</p></div>{actions}</div>{children}</div></div></main>;
}
