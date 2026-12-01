"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, LoaderCircle, LockKeyhole, Mail, ShieldCheck } from "lucide-react";

export default function Home() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const router = useRouter();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Sign in failed.");
      router.push("/dashboard"); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Sign in failed."); }
    finally { setBusy(false); }
  }
  return <main className="login-page"><div className="login-visual"><div className="login-brand"><span className="brand-mark"><GraduationCap size={20} /></span><span>Student Records</span></div><div className="login-copy"><span className="login-overline">STUDENT ADMINISTRATION</span><h1>Student records.<br /><em>Admin access.</em></h1><p>Manage student records, departments, and enrollment details from one dashboard.</p><div className="login-graphic"><div className="graphic-orbit orbit-one" /><div className="graphic-orbit orbit-two" /><div className="graphic-card"><div className="graphic-card-top"><span>SAMPLE RECORDS</span><span className="graphic-status"><i /> ACTIVE</span></div><div className="graphic-number">12</div><div className="graphic-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><div className="graphic-card-foot"><span>STUDENT RECORDS</span><span>2026 / 27</span></div></div><div className="graphic-tag"><span>✳</span> 6 Departments</div><div className="graphic-dots">•••</div></div></div><div className="login-visual-foot">STUDENT RECORDS SYSTEM <span>·</span> ADMIN CONSOLE</div></div><section className="login-panel"><div className="login-form-wrap"><div className="login-mobile-brand"><span className="brand-mark"><GraduationCap size={20} /></span>Student Records</div><div className="login-heading"><div className="login-lock"><LockKeyhole size={18} /></div><span className="login-overline">ADMIN ACCESS</span><h2>Administrator sign in</h2><p>Sign in to manage the student directory.</p></div><form className="login-form" onSubmit={submit}><label><span>Email address</span><div className="login-input"><Mail size={16} /><input type="email" required autoComplete="username" placeholder="admin@campusly.local" value={email} onChange={(event) => setEmail(event.target.value)} /></div></label><label><span>Password</span><div className="login-input"><LockKeyhole size={16} /><input type="password" required autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} /></div></label>{error && <div className="login-error">{error}</div>}<button className="login-submit" disabled={busy}>{busy ? <LoaderCircle size={17} className="spin" /> : null}{busy ? "Signing in…" : "Sign in"}<span>→</span></button></form><div className="demo-access"><div className="demo-label"><span><ShieldCheck size={14} /> LOCAL DEMO ACCESS</span></div><div><span>Email</span><code>admin@campusly.local</code></div><div><span>Password</span><code>campus123</code></div></div><div className="login-foot">Access is limited to the administrator account.</div></div></section></main>;
}
