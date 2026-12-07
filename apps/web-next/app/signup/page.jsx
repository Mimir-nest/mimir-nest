"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { API_URL } from "@/lib/api/client";
import { toast } from "sonner";
import { Logo } from "@/components/pixel";
import { PixelScene } from "@/components/pixel/scenes";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Loader2,
} from "lucide-react";

export default function SignUpPage() {
  const router = useRouter();
  const { login, signup, resendVerification, unverifiedEmail, isLoading: storeLoading } = useAuthStore();

  // Mode: "signup" or "signin"
  const [authMode, setAuthMode] = useState("signup");
  // Tab: "password" or "magic"
  const [authTab, setAuthTab] = useState("password");

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Loading & Progress simulation state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressText, setProgressText] = useState("Authenticating keyring...");
  const [isResending, setIsResending] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (authTab === "magic") {
      // Magic link / verification link dispatch
      setIsSubmitting(true);
      try {
        const res = await resendVerification(email.trim());
        toast.success(res?.message || "Magic verification link sent! Check your inbox.");
      } catch (err) {
        toast.error(err.message || "Failed to send verification link.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Password tab validation
    if (!password) {
      toast.error("Please enter your password.");
      return;
    }

    if (authMode === "signup") {
      if (!name.trim()) {
        toast.error("Please enter your full name.");
        return;
      }
      if (!confirmPassword) {
        toast.error("Please confirm your password.");
        return;
      }
      if (password !== confirmPassword) {
        toast.error("Passwords do not match.");
        return;
      }
      if (password.length < 6) {
        toast.error("Password must be at least 6 characters.");
        return;
      }

      // Execute signup with progress simulation
      setIsSubmitting(true);
      setShowProgress(true);
      setProgressPct(20);
      setProgressText("Generating cryptographic keypair...");

      try {
        const timer1 = setTimeout(() => {
          setProgressPct(65);
          setProgressText("Provisioning user record...");
        }, 300);

        const res = await signup(name.trim(), email.trim(), password, confirmPassword);
        clearTimeout(timer1);

        setProgressPct(100);
        setProgressText("100% OK — Verification Sent");

        setTimeout(() => {
          setShowProgress(false);
          setIsSubmitting(false);
          setRegisteredEmail(email.trim());
          setSignupSuccess(true);
          toast.success(res?.message || "Verification email sent. Verify your email to create your account.");
        }, 500);
      } catch (err) {
        setShowProgress(false);
        setIsSubmitting(false);
        toast.error(err.message || "Failed to create account.");
      }
    } else {
      // Sign In mode
      setIsSubmitting(true);
      setShowProgress(true);
      setProgressPct(35);
      setProgressText("Authenticating keyring...");

      try {
        const timer1 = setTimeout(() => {
          setProgressPct(75);
          setProgressText("Verifying token credentials...");
        }, 250);

        await login(email.trim(), password);
        clearTimeout(timer1);

        setProgressPct(100);
        setProgressText("100% OK — Session Initialized");

        setTimeout(() => {
          setShowProgress(false);
          setIsSubmitting(false);
          toast.success("Welcome back!");
          router.push("/");
        }, 400);
      } catch (err) {
        setShowProgress(false);
        setIsSubmitting(false);
        toast.error(err.message || "Failed to sign in.");
      }
    }
  };

  const handleResend = async (targetEmail) => {
    const emailToSend = targetEmail || unverifiedEmail || email;
    if (!emailToSend) {
      toast.error("Please provide your email address.");
      return;
    }

    setIsResending(true);
    try {
      const res = await resendVerification(emailToSend.trim());
      toast.success(res?.message || `Fresh verification link sent to ${emailToSend}`);
    } catch (err) {
      toast.error(err.message || "Failed to resend verification link.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <>
      {/* Scoped Google Fonts */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
        rel="stylesheet"
      />

      <div className="bg-mn-background text-on-surface min-h-screen relative selection:bg-surface-tint selection:text-on-primary font-sans pixel-grid text-[14px] leading-[22px]">

        {/* HEADER */}
        <header className="fixed top-0 left-0 w-full z-50 bg-bg/95 backdrop-blur-sm border-b border-line">
          <div className="h-16 w-full px-6 flex items-center justify-between max-w-[1520px] mx-auto">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-3">
                <Logo size={32} />
                <span className="display text-[20px] leading-[28px] text-on-surface tracking-tight font-bold">
                  MIMIR NEST{" "}
                  <span className="text-surface-tint text-[12px] font-normal uppercase tracking-widest ml-1">
                    / LOCKIN
                  </span>
                </span>
              </Link>
              <div className="hidden md:flex items-center gap-2 px-2.5 py-1 bg-surface-container-lowest border border-outline-variant rounded-md">
                <div className="w-1.5 h-1.5 bg-surface-tint animate-pulse rounded-full"></div>
                <span className="text-[10px] font-semibold text-surface-tint uppercase tracking-wider">
                  AUTH_NODE_ONLINE
                </span>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-6 text-[12px]">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signin");
                  setSignupSuccess(false);
                }}
                className={`transition-colors tracking-wide ${
                  authMode === "signin"
                    ? "text-surface-tint font-bold"
                    : "text-on-surface hover:text-on-surface"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signup");
                  setSignupSuccess(false);
                }}
                className={`transition-colors tracking-wide ${
                  authMode === "signup"
                    ? "text-surface-tint font-bold"
                    : "text-on-surface hover:text-on-surface"
                }`}
              >
                Sign Up
              </button>
              <Link
                className="text-on-surface hover:text-on-surface transition-colors tracking-wide"
                href="/auth/verify-email"
              >
                Verification
              </Link>
              <a
                className="text-on-surface hover:text-on-surface transition-colors tracking-wide"
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  toast.info("Password recovery: Use 'Magic Link' tab to verify credentials.");
                }}
              >
                Recovery
              </a>
            </nav>

            <div className="flex items-center gap-4">
              <Link
                className="hidden sm:inline-flex items-center gap-1.5 text-[12px] text-on-surface-variant hover:text-on-surface transition-colors"
                href="/"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                Back to website
              </Link>
              <div className="w-8 h-8 rounded-full bg-surface-tint flex items-center justify-center">
                <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
              </div>
            </div>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="relative z-10 w-full pt-20 pb-12">
          <div className="w-full max-w-[1520px] mx-auto px-4 md:px-6 py-4">
            {/* Top Global Status Bar */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-6 pb-2 text-on-surface-variant border-b border-outline-variant/40">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-surface-tint animate-ping"></span>
                <span className="text-[11px] font-medium uppercase tracking-wider text-on-surface">
                  NODE // AUTH_GATE_LOCKIN
                </span>
                <span className="text-outline-variant hidden sm:inline">|</span>
                <span className="text-[11px] text-on-surface-variant hidden sm:inline">
                  REGION: US-EAST (GLOBAL CDN ACTIVE)
                </span>
              </div>
              <div className="flex items-center gap-4 text-[11px]">
                <span className="text-surface-tint flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">bolt</span> OPEN ACCESS
                </span>
                <span className="text-on-surface-variant">v2.4.0-REV</span>
              </div>
            </div>

            {/* Split Grid Container */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              {/* LEFT COLUMN: Auth Form (5 cols) */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div className="flex flex-col h-full justify-between p-6 sm:p-8 lg:p-10 rounded-2xl md:rounded-3xl pop bg-panel relative overflow-hidden">

                  <div className="relative z-10 flex flex-col">
                    {/* Top metadata badge */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] backdrop-blur-md">
                        <span className="w-1.5 h-1.5 rounded-full bg-surface-tint animate-pulse"></span>
                        <span className="text-[11px] tracking-widest text-surface-tint uppercase font-medium">
                          AUTH GATE
                        </span>
                      </div>
                      <span className="text-[11px] text-on-surface-variant/70 tracking-wider">NODE 0x948A</span>
                    </div>

                    {/* Header Title & Subtitle */}
                    <div className="mb-6">
                      <h1 className="display text-[32px] sm:text-[36px] lg:text-[40px] leading-[1.15] text-on-surface tracking-tight font-bold">
                        {authMode === "signup" ? "Start tracking." : "Welcome back."}
                      </h1>
                      <p className="text-[14px] leading-[22px] text-on-surface-variant mt-2 font-normal tracking-wide">
                        {authMode === "signup"
                          ? "Free to start. Open source. No credit card needed."
                          : "Enter your credentials to access your saved progress & bookmarks."}
                      </p>
                    </div>

                    {/* Unverified Email Warning Banner */}
                    {unverifiedEmail && (
                      <div className="mb-5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 space-y-2 text-warn">
                        <div className="flex items-start gap-2.5">
                          <AlertTriangle className="w-4 h-4 text-warn shrink-0 mt-0.5" />
                          <div className="text-xs leading-relaxed">
                            <p className="font-semibold text-warn">Email Verification Required</p>
                            <p className="text-warn/80 mt-0.5">
                              Please verify <span className="font-medium text-warn">{unverifiedEmail}</span> before logging in.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleResend(unverifiedEmail)}
                          disabled={isResending}
                          className="w-full text-xs h-8 bg-amber-500/20 border border-amber-500/30 hover:bg-amber-500/30 text-warn font-medium rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                        >
                          {isResending ? (
                            <>
                              <Loader2 className="w-3 h-3 animate-spin" />
                              Sending Link...
                            </>
                          ) : (
                            <>
                              <RefreshCw className="w-3 h-3" />
                              Resend Verification Email
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* SIGNUP SUCCESS NOTIFICATION */}
                    {signupSuccess ? (
                      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-4 my-2">
                        <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-good flex items-center justify-center mx-auto">
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-base font-bold text-on-surface display">
                            Verify your email address
                          </h3>
                          <p className="text-xs text-on-surface-variant leading-relaxed">
                            We have dispatched an activation link to{" "}
                            <span className="text-good font-semibold">{registeredEmail}</span>.
                            Please open your inbox to activate your account.
                          </p>
                        </div>
                        <div className="pt-2 flex flex-col gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleResend(registeredEmail)}
                            disabled={isResending}
                            className="w-full py-2.5 px-4 text-xs font-semibold rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] text-on-surface transition-all flex items-center justify-center gap-2"
                          >
                            {isResending ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                Resending...
                              </>
                            ) : (
                              <>
                                <RefreshCw className="w-3.5 h-3.5" />
                                Didn't receive email? Resend
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSignupSuccess(false);
                              setAuthMode("signin");
                            }}
                            className="w-full py-2 text-xs text-on-surface-variant hover:text-on-surface transition-colors flex items-center justify-center gap-1.5"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            Switch to Sign In
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* Auth Tab Switcher (Magic Link vs Password) */}
                        <div className="w-full p-1 rounded-xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-md flex gap-1 mb-5">
                          <button
                            type="button"
                            onClick={() => setAuthTab("magic")}
                            className={`flex-1 py-2.5 rounded-lg text-xs uppercase transition-all duration-200 flex items-center justify-center gap-2 ${
                              authTab === "magic"
                                ? "text-on-primary bg-surface-tint font-bold shadow-sm"
                                : "text-on-surface-variant hover:text-on-surface hover:bg-white/[0.03]"
                            }`}
                          >
                            <span className="material-symbols-outlined text-[16px]">link</span>
                            MAGIC LINK
                          </button>
                          <button
                            type="button"
                            onClick={() => setAuthTab("password")}
                            className={`flex-1 py-2.5 rounded-lg text-xs uppercase transition-all duration-200 flex items-center justify-center gap-2 ${
                              authTab === "password"
                                ? "text-on-primary bg-surface-tint font-bold shadow-sm"
                                : "text-on-surface-variant hover:text-on-surface hover:bg-white/[0.03]"
                            }`}
                          >
                            <span className="material-symbols-outlined text-[16px]">key</span>
                            PASSWORD
                          </button>
                        </div>

                        {/* FORM */}
                        <form className="space-y-4" onSubmit={handleSubmit}>
                          {/* Full Name (Sign Up only) */}
                          {authMode === "signup" && authTab === "password" && (
                            <div className="space-y-1.5">
                              <div className="flex justify-between items-center text-xs">
                                <label
                                  htmlFor="auth-name"
                                  className="text-on-surface/90 font-medium tracking-wide uppercase text-[11px]"
                                >
                                  Full Name
                                </label>
                                <span className="text-surface-tint/80 text-[10px]">Required</span>
                              </div>
                              <div className="relative rounded-xl overflow-hidden border border-white/[0.08] bg-white/[0.03] focus-within:border-surface-tint/60 focus-within:bg-white/[0.06] focus-within: transition-all duration-200 backdrop-blur-md">
                                <input
                                  id="auth-name"
                                  type="text"
                                  value={name}
                                  onChange={(e) => setName(e.target.value)}
                                  required
                                  placeholder="Alex Morgan"
                                  className="w-full bg-transparent px-4 py-3 text-[14px] text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none"
                                />
                                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant/60">
                                  <span className="material-symbols-outlined text-[18px]">person</span>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Email Input */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-center text-xs">
                              <label
                                htmlFor="auth-email"
                                className="text-on-surface/90 font-medium tracking-wide uppercase text-[11px]"
                              >
                                Email Address
                              </label>
                              <span className="text-surface-tint/80 text-[10px]">Required</span>
                            </div>
                            <div className="relative rounded-xl overflow-hidden border border-white/[0.08] bg-white/[0.03] focus-within:border-surface-tint/60 focus-within:bg-white/[0.06] focus-within: transition-all duration-200 backdrop-blur-md">
                              <input
                                id="auth-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="you@mimirnest.dev"
                                className="w-full bg-transparent px-4 py-3 text-[14px] text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none"
                              />
                              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant/60">
                                <span className="material-symbols-outlined text-[18px]">alternate_email</span>
                              </div>
                            </div>
                          </div>

                          {/* Password Input (Only on password tab) */}
                          {authTab === "password" && (
                            <div className="space-y-1.5">
                              <div className="flex justify-between items-center text-xs">
                                <label
                                  htmlFor="auth-pass"
                                  className="text-on-surface/90 font-medium tracking-wide uppercase text-[11px]"
                                >
                                  Password
                                </label>
                                {authMode === "signin" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setAuthTab("magic");
                                      toast.info("Enter your email and click Send Magic Link to recover access.");
                                    }}
                                    className="text-surface-tint hover:text-on-surface transition-colors text-[11px]"
                                  >
                                    Forgot password?
                                  </button>
                                )}
                              </div>
                              <div className="relative rounded-xl overflow-hidden border border-white/[0.08] bg-white/[0.03] focus-within:border-surface-tint/60 focus-within:bg-white/[0.06] focus-within: transition-all duration-200 backdrop-blur-md flex items-center">
                                <input
                                  id="auth-pass"
                                  type={showPassword ? "text" : "password"}
                                  value={password}
                                  onChange={(e) => setPassword(e.target.value)}
                                  required
                                  placeholder="••••••••••••••••"
                                  className="w-full bg-transparent px-4 py-3 text-[14px] text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none tracking-widest"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword(!showPassword)}
                                  className="px-3 py-1 mr-1 text-on-surface-variant hover:text-surface-tint transition-colors uppercase tracking-wider text-[11px]"
                                >
                                  {showPassword ? "HIDE" : "SHOW"}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Confirm Password (Sign Up only) */}
                          {authMode === "signup" && authTab === "password" && (
                            <div className="space-y-1.5">
                              <div className="flex justify-between items-center text-xs">
                                <label
                                  htmlFor="auth-confirm-pass"
                                  className="text-on-surface/90 font-medium tracking-wide uppercase text-[11px]"
                                >
                                  Confirm Password
                                </label>
                                <span className="text-surface-tint/80 text-[10px]">Min 6 chars</span>
                              </div>
                              <div className="relative rounded-xl overflow-hidden border border-white/[0.08] bg-white/[0.03] focus-within:border-surface-tint/60 focus-within:bg-white/[0.06] focus-within: transition-all duration-200 backdrop-blur-md flex items-center">
                                <input
                                  id="auth-confirm-pass"
                                  type={showPassword ? "text" : "password"}
                                  value={confirmPassword}
                                  onChange={(e) => setConfirmPassword(e.target.value)}
                                  required
                                  placeholder="••••••••••••••••"
                                  className="w-full bg-transparent px-4 py-3 text-[14px] text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none tracking-widest"
                                />
                              </div>
                            </div>
                          )}

                          {/* Submit Button */}
                          <button
                            id="submit-auth-btn"
                            type="submit"
                            disabled={isSubmitting || storeLoading}
                            className="w-full mt-2 py-3.5 px-4 rounded-xl bg-on-surface text-mn-background text-[14px] font-bold uppercase tracking-wider hover:bg-surface-tint hover:text-on-primary transition-all duration-200 flex items-center justify-center gap-2 group shadow-md active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                          >
                            <span>
                              {authTab === "magic"
                                ? "SEND VERIFIED MAGIC LINK"
                                : authMode === "signup"
                                ? "INITIALIZE SESSION"
                                : "AUTHORIZE ACCESS"}
                            </span>
                            <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                              arrow_forward
                            </span>
                          </button>

                          {/* Verification Progress Box */}
                          {showProgress && (
                            <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3 space-y-2 backdrop-blur-md animate-in fade-in duration-200">
                              <div className="flex justify-between text-xs">
                                <span className="text-surface-tint animate-pulse flex items-center gap-1.5">
                                  <span className="material-symbols-outlined text-[14px]">sync</span>
                                  {progressText}
                                </span>
                                <span className="text-on-surface-variant font-semibold">{progressPct}%</span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-white/[0.05] overflow-hidden">
                                <div
                                  className="h-full bg-surface-tint transition-all duration-300 rounded-full"
                                  style={{ width: `${progressPct}%` }}
                                ></div>
                              </div>
                            </div>
                          )}
                        </form>

                        {/* Divider */}
                        <div className="relative my-6 flex items-center justify-center">
                          <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-white/[0.08]"></div>
                          </div>
                          <span className="relative bg-panel px-3 py-0.5 rounded-full border border-white/[0.06] text-[10px] text-on-surface-variant uppercase tracking-widest font-semibold">
                            OR CONTINUE WITH
                          </span>
                        </div>

                        {/* OAuth Buttons */}
                        <div className="grid grid-cols-2 gap-3">
                          <a
                            href={`${API_URL}/auth/google`}
                            className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] hover:border-white/20 text-on-surface text-[12px] font-medium transition-all duration-200 group active:scale-[0.98]"
                          >
                            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                              <path
                                d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.3 8.8 5 12 5z"
                                fill="#EA4335"
                              ></path>
                              <path
                                d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
                                fill="#4285F4"
                              ></path>
                              <path
                                d="M5.3 14.7c-.2-.7-.4-1.5-.4-2.7s.1-2 .4-2.7L1.6 6.4C.6 8.3 0 10.1 0 12s.6 3.7 1.6 5.6l3.7-2.9z"
                                fill="#FBBC05"
                              ></path>
                              <path
                                d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.2 0-5.8-2.3-6.7-5.3L1.6 16c1.9 3.8 5.8 7 10.4 7z"
                                fill="#34A853"
                              ></path>
                            </svg>
                            <span>Google</span>
                          </a>

                          <a
                            href={`${API_URL}/auth/github`}
                            className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] hover:border-white/20 text-on-surface text-[12px] font-medium transition-all duration-200 group active:scale-[0.98]"
                          >
                            <svg className="w-4 h-4 fill-current text-on-surface shrink-0" viewBox="0 0 24 24">
                              <path
                                clipRule="evenodd"
                                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                                fillRule="evenodd"
                              ></path>
                            </svg>
                            <span>GitHub</span>
                          </a>
                        </div>

                        {/* Toggle Mode Link */}
                        <div className="mt-6 text-center">
                          {authMode === "signup" ? (
                            <p className="text-[12px] text-on-surface-variant">
                              Already have an account?
                              <button
                                type="button"
                                onClick={() => setAuthMode("signin")}
                                className="text-surface-tint hover:text-white transition-colors font-semibold ml-1.5 underline-offset-4 hover:underline"
                              >
                                Sign In
                              </button>
                            </p>
                          ) : (
                            <p className="text-[12px] text-on-surface-variant">
                              Don't have an account?
                              <button
                                type="button"
                                onClick={() => setAuthMode("signup")}
                                className="text-surface-tint hover:text-white transition-colors font-semibold ml-1.5 underline-offset-4 hover:underline"
                              >
                                Sign Up
                              </button>
                            </p>
                          )}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Bottom Minimal Metric Strip */}
                  <div className="relative z-10 mt-8 pt-5 border-t border-white/[0.08]">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                        <div className="text-surface-tint font-bold display text-[20px] leading-[28px]">
                          8+
                        </div>
                        <div className="text-on-surface-variant text-[10px] tracking-tight uppercase mt-0.5">
                          STUDENT TOOLS
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                        <div className="text-on-surface font-bold display text-[20px] leading-[28px]">
                          50+
                        </div>
                        <div className="text-on-surface-variant text-[10px] tracking-tight uppercase mt-0.5">
                          RESOURCES
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                        <div className="text-surface-tint font-bold display text-[20px] leading-[28px]">
                          100%
                        </div>
                        <div className="text-on-surface-variant text-[10px] tracking-tight uppercase mt-0.5">
                          OPEN CORE
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 text-center">
                      <span className="text-[10px] text-on-surface-variant/70 tracking-wider uppercase">
                        Join 3,000+ engineers from Waterloo, Berkeley &amp; CMU
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Hero Display Showcase (7 cols) */}
              <div className="lg:col-span-7 relative flex flex-col justify-between overflow-hidden frame p-6 sm:p-8 lg:p-10 min-h-[580px]">
                {/* Visual Backdrop */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                  <PixelScene kind="signup" cover />
                </div>

                {/* Top Badge */}
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Logo size={28} />
                    <span className="font-bold tracking-widest text-on-surface uppercase text-[11px]">
                      MIMIR // LOCKIN
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-panel border border-line">
                    <span className="w-1.5 h-1.5 rounded-full bg-surface-tint animate-pulse"></span>
                    <span className="text-[11px] text-on-surface-variant tracking-wider uppercase font-medium">
                      SAME SKY, MORE POSSIBILITIES
                    </span>
                  </div>
                </div>

                {/* Center Hero Copy */}
                <div className="relative z-10 mt-8 mb-auto max-w-xl pop rounded-2xl bg-panel p-6">
                  <div className="inline-flex items-center gap-2 mb-3">
                    <span className="w-2 h-2 rounded-full bg-surface-tint"></span>
                    <span className="text-[11px] tracking-widest text-surface-tint font-semibold uppercase">
                      A MORE CURIOUS DEVELOPER INTERNET
                    </span>
                  </div>
                  <h2 className="display text-[36px] lg:text-[48px] lg:leading-[52px] font-semibold tracking-tight text-fg">
                    Building a<br />
                    <span className="text-surface-tint">Brighter</span>
                    <span className="text-surface-tint"> Tomorrow.</span>
                  </h2>
                  <p className="mt-3.5 text-[14px] leading-[22px] text-on-surface/90 max-w-md">
                    Everything you need for college and beyond. Study smarter, build real systems, and reach higher.
                  </p>
                </div>

                {/* Bottom Card Footer */}
                <div className="relative z-10 flex items-center justify-between text-on-surface-variant text-[11px] pt-4 border-t border-outline-variant/60 bg-panel px-6 -mx-6 lg:-mx-10 -mb-6 lg:-mb-10 py-3 rounded-b-2xl md:rounded-b-3xl">
                  <span>OPEN CORE // STUDENT FOUNDATION</span>
                  <span className="text-on-surface/90 font-medium">DISCIPLINE BUILDS FREEDOM</span>
                </div>
              </div>
            </div>

            {/* Bottom Secondary Info / University Backing Strip */}
            <div className="mt-8 pt-4 flex flex-wrap items-center justify-between gap-4 text-on-surface-variant text-[12px] border-t border-outline-variant/40">
              <div className="flex items-center gap-4">
                <Link
                  className="hover:text-surface-tint transition-colors flex items-center gap-1.5 text-[11px]"
                  href="/"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span> RETURN TO CORE PLATFORM
                </Link>
                <span className="text-surface-container-lowest">|</span>
                <span className="text-[11px]">MIMIR_NEST_STUDENT_FOUNDATION © 2026</span>
              </div>
              <div className="flex items-center gap-6 text-[11px]">
                <a
                  className="hover:text-on-surface transition-colors flex items-center gap-1.5"
                  href="https://github.com/Mimir-nest/mimir-nest"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="material-symbols-outlined text-[14px]">code</span> GITHUB REPO
                </a>
                <Link className="hover:text-on-surface transition-colors" href="/security">
                  SECURITY ARCHITECTURE
                </Link>
                <span className="text-surface-tint font-medium">STATUS: OPERATIONAL</span>
              </div>
            </div>
          </div>
        </main>

        {/* FOOTER */}
        <footer className="relative z-10 w-full bg-mn-background/60 py-6 border-t border-outline-variant">
          <div className="w-full max-w-[1520px] mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-on-surface-variant text-[12px]">
            <div className="flex items-center gap-3">
              <span className="text-[11px]">MIMIR_NEST_LOCKIN_v2.4.0</span>
              <span>•</span>
              <span>TERMINAL AUTH PROTOCOL</span>
            </div>
            <div className="flex items-center gap-6">
              <Link className="hover:text-surface-tint transition-colors" href="/security">
                Security Architecture
              </Link>
              <a
                className="hover:text-surface-tint transition-colors"
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  toast.info("All nodes operating normally. 99.99% uptime.");
                }}
              >
                Audit Status
              </a>
              <a
                className="hover:text-surface-tint transition-colors"
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  toast.info("Telemetry active: Node latency < 12ms.");
                }}
              >
                Telemetry
              </a>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
