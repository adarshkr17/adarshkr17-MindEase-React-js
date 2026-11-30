"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Link from "@/components/ui/RouterLink";
import { BriefcaseMedical, Heart, Leaf, Sparkles, UserRound } from "lucide-react";

export default function AuthForm({ mode, action, notice = "", initialRole = "patient" }) {
  const [state, setState] = useState({});
  const [pending, setPending] = useState(false);
  const isRegister = mode === "register";
  const isReset = mode === "reset";
  const isSetPassword = mode === "set-password";
  const [role, setRole] = useState(initialRole);
  const navigate = useNavigate();
  const submit = async (event) => {
    event.preventDefault();
    setPending(true);
    const result = await action({}, new FormData(event.currentTarget));
    setState(result || {});
    setPending(false);
    if (result?.user) navigate(result.user.role === "therapist" ? "/therapist" : "/dashboard");
    else if (result?.success && isRegister) navigate("/login?registered=1");
    else if (result?.success && isSetPassword) navigate("/settings");
    return result;
  };

  return <main className="auth-page"><div className="auth-shell">
    <aside className="auth-aside">
      <Link href="/" className="auth-brand"><span><Heart size={18} fill="currentColor"/></span>MindEase</Link>
      <div className="auth-aside-copy"><span className="auth-aside-kicker"><Sparkles size={13}/> A SPACE FOR YOUR WELLBEING</span><h2>Care for your mind, one step at a time.</h2><p>Build healthy routines, find thoughtful support, and keep your progress in one calm place.</p></div>
      <div className="auth-art" aria-hidden="true"><div className="auth-art-orbit orbit-one"/><div className="auth-art-orbit orbit-two"/><div className="auth-art-center"><Leaf size={41} strokeWidth={1.35}/></div><div className="auth-art-note note-one"><span><Heart size={13} fill="currentColor"/></span> A little progress, every day</div><div className="auth-art-note note-two"><span><Sparkles size={13}/></span> Your space to reset</div></div>
      <p className="auth-aside-foot">Private by design <span/> Here when you need us</p>
    </aside>

    <section className="auth-card">
      <div className="auth-intro"><span className="welcome-eyebrow">{isRegister ? "GET STARTED" : isReset || isSetPassword ? "ACCOUNT SECURITY" : "WELCOME BACK"}</span><h1>{isSetPassword ? "Change your password" : isReset ? "Password help" : isRegister ? "Create your account" : "Sign in to MindEase"}</h1><p>{isSetPassword ? "Verify your current password and choose a new one." : isReset ? "Email recovery is disabled. Sign in to change your password or contact support." : isRegister ? "A calmer space for your wellness journey starts here." : "Continue to your personal wellness space."}</p></div>
      <form onSubmit={submit} className="auth-form">
        {isRegister && <><label>Name<input name="name" autoComplete="name" minLength={2} maxLength={80} required placeholder="Your name"/></label><label>Username<input name="username" autoComplete="username" minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" required placeholder="Choose a unique username"/><span className="form-hint">3–24 letters, numbers, or underscores. Usernames must be unique.</span></label><label>Phone number<input name="phoneNumber" type="tel" autoComplete="tel" inputMode="tel" required placeholder="+91 9876543210"/><span className="form-hint">Include your country code. Use a number where you can receive calls.</span></label></>}
        {isRegister && <fieldset className="role-picker"><legend>Choose your account</legend><div className="role-options">
          <label className={`role-option ${role === "patient" ? "selected" : ""}`}><input type="radio" name="role" value="patient" checked={role === "patient"} onChange={() => setRole("patient")}/><span className="role-option-icon"><UserRound size={18}/></span><span className="role-option-copy"><strong>Patient</strong><small>Find support for yourself</small></span><span className="role-option-check"/></label>
          <label className={`role-option ${role === "therapist" ? "selected" : ""}`}><input type="radio" name="role" value="therapist" checked={role === "therapist"} onChange={() => setRole("therapist")}/><span className="role-option-icon"><BriefcaseMedical size={18}/></span><span className="role-option-copy"><strong>Therapist</strong><small>Support your clients</small></span><span className="role-option-check"/></label>
        </div></fieldset>}
        {isRegister && role === "therapist" && <><label>Specialization<input name="specialization" minLength={2} maxLength={120} required placeholder="e.g. Family therapist"/></label><label>Short professional introduction<textarea name="biography" maxLength={1200} rows={3} placeholder="Share your experience and approach"/></label><p className="form-hint">Your profile is available after signup. You can update it from your therapist workspace.</p></>}
        {!isSetPassword && <label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label>}
        {!isReset && <label>{isSetPassword ? "Current password" : "Password"}<input name={isSetPassword ? "current_password" : "password"} type="password" autoComplete={isRegister || isSetPassword ? "new-password" : "current-password"} minLength={isRegister || isSetPassword ? 10 : undefined} required placeholder={isRegister || isSetPassword ? "At least 10 characters" : "Your password"}/></label>}
        {isSetPassword && <><label>New password<input name="password" type="password" autoComplete="new-password" minLength={10} required placeholder="At least 10 characters"/></label><label>Confirm new password<input name="confirmation" type="password" autoComplete="new-password" minLength={10} required placeholder="Enter it again"/></label></>}
        {notice && <p className="auth-message success" role="status">{notice}</p>}
        {state.error && <p className="auth-message error" role="alert">{state.error}</p>}
        {state.success && <p className="auth-message success" role="status">{state.success}</p>}
        {!isReset && <button className="auth-submit" type="submit" disabled={pending}>{pending ? "Please wait..." : isSetPassword ? "Update password" : isRegister ? "Create account" : "Sign in"}</button>}
      </form>
      <div className="auth-links">{isReset || isSetPassword ? <Link href={isReset ? "/login" : "/settings"}>{isReset ? "Back to sign in" : "Back to settings"}</Link> : isRegister ? <span>Already have an account? <Link href="/login">Sign in</Link></span> : <><Link href="/forgot-password">Need password help?</Link><span>New to MindEase? <Link href="/register">Create an account</Link></span></>}</div>
      <p className="auth-privacy">Your journal and wellness details are private to your account.</p>
    </section>
  </div></main>;
}
