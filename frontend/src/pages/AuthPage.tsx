import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../api/axios";

export function AuthPage({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const { user, login, signup } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/home" replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (new TextEncoder().encode(password).length > 72) {
      notify(
        "error",
        "Check your password",
        "Please use a password no longer than 72 bytes.",
      );
      return;
    }
    setBusy(true);
    try {
      const credentials = { email: email.trim().toLowerCase(), password };
      if (isSignup) {
        await signup({ name: name.trim(), ...credentials });
        notify(
          "success",
          "Your account is ready",
          "Sign in to make yourself at home.",
        );
        navigate("/login", {
          replace: true,
          state: { email: credentials.email },
        });
      } else {
        await login(credentials);
        notify("success", "Welcome back", "You have signed in successfully.");
        navigate("/home", { replace: true });
      }
    } catch (error) {
      notify(
        "error",
        isSignup ? "Could not create account" : "Could not sign in",
        getErrorMessage(error),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <div className="w-full max-w-[410px]" key={mode}>
        <div className="auth-eyebrow">
          <span className="text-[9px] leading-relaxed font-semibold tracking-[1.6px] text-muted">
            YOUR LITTLE CORNER OF FORMA
          </span>
          <span className="text-[8px] tracking-widest whitespace-nowrap text-[#9b9e91]">
            EST. 2026
          </span>
        </div>
        <nav
          className="mt-4 mb-5 flex gap-1 rounded-lg border border-[#e6e7de] bg-[#eeeee7] p-1 [&>a]:flex-1 [&>a]:rounded [&>a]:px-1 [&>a]:py-2.5 [&>a]:text-center [&>a]:text-[11px] [&>a]:font-medium [@media(max-height:900px)]:mt-0 [@media(max-height:900px)]:mb-4"
          aria-label="Account access"
        >
          <Link
            to="/login"
            className={
              !isSignup
                ? "bg-surface text-ink shadow-sm"
                : "text-[#7d8175] hover:text-ink"
            }
            aria-current={!isSignup ? "page" : undefined}
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className={
              isSignup
                ? "bg-surface text-ink shadow-sm"
                : "text-[#7d8175] hover:text-ink"
            }
            aria-current={isSignup ? "page" : undefined}
          >
            Create an account
          </Link>
        </nav>

        <div className="auth-heading">
          <span className="mb-2.5 inline-flex size-8 items-center justify-center rounded-full bg-hover text-2xl text-[#728168] [@media(max-height:900px)]:hidden">
            {isSignup ? "✳" : "↗"}
          </span>
          <h1>
            {isSignup ? (
              <>
                Make room for
                <br />
                <em>good things.</em>
              </>
            ) : (
              <>
                Welcome back.
                <br />
                <em>Make yourself at home.</em>
              </>
            )}
          </h1>
          <p>
            {isSignup
              ? "A few details, and you’re part of the everyday."
              : "Your next favorite thing is just around the corner."}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="[&>fieldset]:m-0 [&>fieldset]:min-w-0 [&>fieldset]:border-0 [&>fieldset]:p-0 [&>fieldset:disabled]:opacity-60"
          aria-label={isSignup ? "Create account" : "Sign in"}
        >
          <fieldset disabled={busy}>
            {isSignup && (
              <div className="auth-field">
                <label htmlFor="name">Full name</label>
                <div className="auth-input">
                  <UserRound size={18} />
                  <input
                    id="name"
                    name="name"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    maxLength={100}
                    pattern=".*\S.*"
                  />
                </div>
              </div>
            )}
            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <div className="auth-input">
                <Mail size={18} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  maxLength={254}
                />
              </div>
            </div>
            <div className="auth-field">
              <label htmlFor="password">
                Password{" "}
                <span>
                  {isSignup ? "At least 8 characters" : "Your account password"}
                </span>
              </label>
              <div className="auth-input">
                <LockKeyhole size={18} />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  placeholder={
                    isSignup ? "Create a password" : "Enter your password"
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={8}
                  maxLength={72}
                />
                <button
                  className="grid shrink-0 place-items-center bg-transparent py-3 pr-3 pl-1 text-[#929b87] hover:text-ink"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button
              className="mt-1.5 flex min-h-11 w-full items-center justify-center gap-2.5 rounded border border-ink bg-ink px-5 py-3 text-xs font-medium text-[#fffef7] transition-colors hover:bg-[#253c30] [&>svg:last-child:not(.animate-spin)]:ml-auto"
              type="submit"
            >
              {busy ? (
                <>
                  <LoaderCircle
                    className="animate-spin motion-reduce:animate-none"
                    size={19}
                  />
                  {isSignup ? "Creating your account…" : "Signing you in…"}
                </>
              ) : (
                <>
                  {isSignup ? "Create my account" : "Sign in to Forma"}
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </fieldset>
        </form>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-[#8a8e80] [&>a]:ml-1 [&>a]:inline-flex [&>a]:items-center [&>a]:gap-1 [&>a]:font-semibold [&>a]:text-[#3b513b] hover:[&>a]:underline [@media(max-height:650px)]:mt-3">
          {isSignup ? "Already feel at home?" : "New around here?"}{" "}
          <Link to={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Sign in" : "Join the good things"}{" "}
            <ArrowRight size={13} />
          </Link>
        </p>
        <div className="auth-footer-note">
          <span className="h-px flex-1 bg-[#e2e5d9]" />
          <span>
            <Check size={13} /> No clutter. Just a little more you.
          </span>
          <span className="h-px flex-1 bg-[#e2e5d9]" />
        </div>
      </div>
    </AuthLayout>
  );
}
