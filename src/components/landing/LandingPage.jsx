import Link from "@/components/ui/RouterLink";
import { ArrowRight, BookHeart, CalendarDays, ChartNoAxesCombined, Heart, MessageCircle, ShieldCheck, Sparkles, Wind } from "lucide-react";

const features = [
  { icon: Wind, title: "Notice how you feel", text: "Save private mood check-ins and look for patterns over time." },
  { icon: BookHeart, title: "Make room to reflect", text: "Use a personal journal and set small goals at your own pace." },
  { icon: CalendarDays, title: "Plan a conversation", text: "Browse therapist profiles and request a text consultation." },
  { icon: ChartNoAxesCombined, title: "See your progress", text: "Keep your check-ins, goals, and practices together in one place." },
];

const steps = [
  ["01", "Create your space", "Choose a patient or therapist account and sign in securely."],
  ["02", "Take one small step", "Patients can check in, journal, or browse therapist profiles."],
  ["03", "Keep a conversation going", "Request an appointment and use its private text chat."],
];

export default function LandingPage() {
  return <main className="marketing-page">
    <header className="marketing-header"><Link href="/" className="marketing-brand"><span><Heart size={17} fill="currentColor"/></span>MindEase</Link><nav className="marketing-desktop-nav" aria-label="Main navigation"><a href="#features">What you can do</a><a href="#how-it-works">How it works</a></nav><details className="marketing-mobile-nav"><summary aria-label="Open navigation menu">Menu</summary><nav className="marketing-mobile-panel" aria-label="Mobile navigation"><a href="#features">What you can do</a><a href="#how-it-works">How it works</a></nav></details><div className="marketing-auth"><Link href="/login" className="marketing-login">Sign in</Link><Link href="/register" className="marketing-signup">Create account <ArrowRight size={15}/></Link></div></header>

    <section className="marketing-hero"><div className="marketing-hero-copy"><span className="marketing-eyebrow"><Sparkles size={14}/> A calmer space for everyday wellbeing</span><h1>Care for your mind,<br/><em>one step at a time.</em></h1><p>Check in with yourself, build gentle routines, and find a therapist when you’re ready to talk.</p><div className="marketing-hero-actions"><Link href="/register" className="marketing-primary">Get started <ArrowRight size={16}/></Link><Link href="/therapists" className="marketing-secondary">Explore therapists</Link></div><div className="marketing-note"><ShieldCheck size={15}/> Your journal and mood entries stay in your account.</div></div>
      <div className="marketing-preview" aria-label="Illustration of the MindEase wellness dashboard"><div className="preview-topline"><span className="preview-brand-dot"><Heart size={12} fill="currentColor"/></span><div><small>YOUR WELLNESS SPACE</small><strong>A little progress adds up</strong></div><span className="preview-avatar">M</span></div><div className="preview-cards"><article><span>MOOD CHECK-INS</span><strong>Make space to notice</strong><div className="preview-chip-row"><i/><i/><i/><i/><i/><i/><i/></div></article><article><span>PERSONAL GOALS</span><strong>Small steps, at your pace</strong><div className="preview-progress"><i/></div></article></div><div className="preview-bottom"><div className="preview-bottom-icon"><MessageCircle size={16}/></div><div><strong>Private text conversations</strong><small>Pick up where your appointment begins</small></div><ArrowRight size={15}/></div><div className="preview-decoration" aria-hidden="true">✳</div></div>
    </section>

    <section className="marketing-trust"><div><span className="trust-icon"><Heart size={17}/></span><strong>Go at your own pace</strong><small>Start with the tools that feel right for you.</small></div><div><span className="trust-icon"><ShieldCheck size={17}/></span><strong>Personal by design</strong><small>Your journal and check-ins are tied to your account.</small></div><div><span className="trust-icon"><MessageCircle size={17}/></span><strong>Text consultations</strong><small>Appointment chats stay available to participants.</small></div></section>

    <section className="marketing-section" id="features"><div className="marketing-section-heading"><span className="marketing-eyebrow">YOUR SPACE, YOUR ROUTINE</span><h2>Wellbeing tools that fit into real life.</h2><p>Simple ways to reflect, find support, and keep track of the steps you choose.</p></div><div className="marketing-feature-grid">{features.map(({ icon: Icon, title, text }) => <article className="marketing-feature" key={title}><span><Icon size={19}/></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>

    <section className="marketing-steps" id="how-it-works"><div className="marketing-section-heading"><span className="marketing-eyebrow">A SIMPLE START</span><h2>Begin wherever you are.</h2></div><div className="marketing-step-grid">{steps.map(([number, title, text]) => <article key={number}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div></article>)}</div></section>

    <section className="marketing-roles"><article><span className="marketing-eyebrow">FOR YOURSELF</span><h2>Build a steadier routine.</h2><p>Track moods, write privately, make goals, and request a consultation when you’re ready.</p><Link href="/register?role=patient" className="marketing-role-link">Create a patient account <ArrowRight size={15}/></Link></article><article><span className="marketing-eyebrow">FOR THERAPISTS</span><h2>Support conversations with care.</h2><p>Set up a therapist profile, manage appointment requests, and message patients privately.</p><Link href="/register?role=therapist" className="marketing-role-link">Create a therapist account <ArrowRight size={15}/></Link></article></section>

    <footer className="marketing-footer"><Link href="/" className="marketing-brand"><span><Heart size={15} fill="currentColor"/></span>MindEase</Link><p>A personal space for mental wellness and support.</p><Link href="/help">Help and urgent support</Link><small>MindEase does not provide emergency services or medical diagnoses. If you are in immediate danger, contact local emergency services.</small></footer>
  </main>;
}
