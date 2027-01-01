import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Store, UserRound, Zap } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";
import App from "./App";
import "./AuthGate.css";

type Workspace = { id: string; storeId: string; name: string; role: string; storeName: string };

export default function AuthGate() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [storeName, setStoreName] = useState("Main Store");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [workspaceRefresh, setWorkspaceRefresh] = useState(0);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!alive) return;
      if (sessionError) setError(sessionError.message);
      setSession(data.session);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setWorkspaces([]);
      return;
    }
    let alive = true;
    const load = async () => {
      setWorkspaceLoading(true);
      setError("");
      const { data: memberships, error: membershipError } = await supabase
        .from("memberships")
        .select("business_id, role")
        .eq("user_id", session.user.id);
      if (!alive) return;
      if (membershipError) {
        setError(`We signed you in, but could not load your workspace: ${membershipError.message}`);
        setWorkspaceLoading(false);
        return;
      }
      const ids = [...new Set((memberships || []).map((item: any) => item.business_id).filter(Boolean))];
      if (!ids.length) {
        setWorkspaces([]);
        setWorkspaceLoading(false);
        return;
      }
      const [{ data: businesses, error: businessError }, { data: stores }] = await Promise.all([
        supabase.from("businesses").select("*").in("id", ids),
        supabase.from("stores").select("*").in("business_id", ids),
      ]);
      if (!alive) return;
      if (businessError) {
        setError(`Your account is signed in, but workspace details could not be loaded: ${businessError.message}`);
        setWorkspaceLoading(false);
        return;
      }
      const mapped = (businesses || []).map((business: any) => {
        const membership = (memberships || []).find((item: any) => item.business_id === business.id);
        const store = (stores || []).find((item: any) => item.business_id === business.id);
        return {
          id: business.id,
          name: business.business_name || business.name || "My Business",
          role: membership?.role || "Member",
          storeId: store?.id || "",
          storeName: store?.store_name || store?.name || "Main Store",
        };
      });
      setWorkspaces(mapped);
      setWorkspaceLoading(false);
    };
    load();
    return () => { alive = false; };
  }, [session, workspaceRefresh]);

  const activeWorkspace = useMemo(() => workspaces[0], [workspaces]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "login") {
        const { error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (loginError) throw loginError;
      } else {
        if (!businessName.trim()) throw new Error("Please enter your business name.");
        const { data, error: signupError } = await supabase.auth.signUp({ email: email.trim(), password });
        if (signupError) throw signupError;
        if (!data.session) {
          setMessage("Your account has been created. Please verify your email, then sign in to create your business workspace.");
        } else {
          const { error: createError } = await supabase.rpc("create_business", {
            p_business_name: businessName.trim(),
            p_store_name: storeName.trim() || "Main Store",
          });
          if (createError) throw createError;
          setMessage("Your business workspace is ready.");
          setWorkspaceRefresh((value) => value + 1);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword() {
    setError("");
    setMessage("");
    if (!email.trim()) {
      setError("Enter your email address first, then choose Forgot password.");
      return;
    }
    setBusy(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim());
    setBusy(false);
    if (resetError) setError(resetError.message);
    else setMessage("If an account exists for this email, a password reset link has been sent.");
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setSession(null);
    setMessage("You have signed out.");
  }

  if (loading || (session && workspaceLoading)) {
    return <div className="auth-loading"><div className="auth-loader" /><span>Preparing your TeraRetail workspace…</span></div>;
  }

  if (session && activeWorkspace) {
  return <App
  key={activeWorkspace.id}
  onSignOut={handleSignOut}
  businessId={activeWorkspace.id}
  storeId={activeWorkspace.storeId}
  businessName={activeWorkspace.name}
  storeName={activeWorkspace.storeName}
  userRole={activeWorkspace.role}
  userEmail={session.user.email || ""}
/>;
  }

  if (session && !workspaceLoading && workspaces.length === 0) {
    return (
      <main className="auth-page">
        <section className="auth-card auth-no-workspace">
          <div className="auth-brand"><img src={`${import.meta.env.BASE_URL}teraretail-logo.svg`} alt="TeraRetail" /><div><strong>TeraRetail</strong><span>BY TERASYNCTECH</span></div></div>
          <div className="auth-icon"><Store size={25} /></div>
          <h1>Welcome to TeraRetail</h1>
          <p>Your account is signed in, but it is not linked to a business workspace yet.</p>
          <button className="auth-primary" onClick={handleSignOut}>Sign out and return to login</button>
          {error && <div className="auth-alert auth-error">{error}</div>}
        </section>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-background-glow auth-glow-one" />
      <div className="auth-background-glow auth-glow-two" />
      <section className="auth-layout">
        <div className="auth-showcase">
          <div className="auth-brand auth-brand-light">
            <img src={`${import.meta.env.BASE_URL}teraretail-logo.svg`} alt="TeraRetail" />
            <div><strong>TeraRetail</strong><span>BY TERASYNCTECH</span></div>
          </div>
          <div className="auth-showcase-copy">
            <div className="auth-eyebrow"><Zap size={14} /> SMART RETAIL. SIMPLIFIED.</div>
            <h1>Run your store.<br /><em>Grow your business.</em></h1>
            <p>One clear view of billing, inventory, customers and performance — built for the way modern retailers work.</p>
          </div>
          <div className="auth-feature-list">
            <div><span><Store size={17} /></span><div><strong>Everyday retail operations</strong><small>Billing, products and stock in one workspace</small></div></div>
            <div><span><ShieldCheck size={17} /></span><div><strong>Secure account access</strong><small>Your workspace is linked to your account</small></div></div>
          </div>
          <div className="auth-showcase-footer">© 2026 TeraSyncTech. All rights reserved.</div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-mobile-brand auth-brand"><img src={`${import.meta.env.BASE_URL}teraretail-logo.svg`} alt="TeraRetail" /><div><strong>TeraRetail</strong><span>BY TERASYNCTECH</span></div></div>
          <div className="auth-form-heading">
            <div className="auth-form-kicker">{mode === "login" ? "YOUR WORKSPACE AWAITS" : "GET STARTED WITH TERARETAIL"}</div>
            <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
            <p>{mode === "login" ? "Sign in to continue to your retail workspace." : "Set up your account and your first store."}</p>
          </div>
          <div className="auth-mode-switch">
            <button className={mode === "login" ? "selected" : ""} onClick={() => { setMode("login"); setError(""); setMessage(""); }}>Sign in</button>
            <button className={mode === "signup" ? "selected" : ""} onClick={() => { setMode("signup"); setError(""); setMessage(""); }}>Create account</button>
          </div>
          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "signup" && <>
              <label htmlFor="auth-business">Business name</label>
              <div className="auth-input-wrap"><Store size={17} /><input id="auth-business" value={businessName} onChange={e => setBusinessName(e.target.value)} placeholder="e.g. Sharma General Store" required /></div>
              <label htmlFor="auth-store">First store name</label>
              <div className="auth-input-wrap"><Store size={17} /><input id="auth-store" value={storeName} onChange={e => setStoreName(e.target.value)} placeholder="Main Store" /></div>
            </>}
            <label htmlFor="auth-email">Email address</label>
            <div className="auth-input-wrap"><Mail size={17} /><input id="auth-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" required /></div>
            <label htmlFor="auth-password">Password</label>
            <div className="auth-input-wrap"><LockKeyhole size={17} /><input id="auth-password" type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" minLength={6} required /><button type="button" className="auth-eye" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            {mode === "login" && <button type="button" className="auth-forgot" onClick={handleForgotPassword} disabled={busy}>Forgot password?</button>}
            {error && <div className="auth-alert auth-error">{error}</div>}
            {message && <div className="auth-alert auth-success">{message}</div>}
            <button className="auth-primary" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in to TeraRetail" : "Create my workspace"}<ArrowRight size={17} /></button>
          </form>
          <div className="auth-secure-note"><ShieldCheck size={15} /> Secure sign-in powered by Supabase</div>
          <div className="auth-form-bottom"><UserRound size={14} /> Need access? Contact your business administrator.</div>
        </div>
      </section>
    </main>
  );
}
