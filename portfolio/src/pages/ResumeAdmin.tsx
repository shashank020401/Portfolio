import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import type { Session } from "@supabase/supabase-js";

import {
  LockKeyhole,
  LogOut,
  LoaderCircle,
} from "lucide-react";

import { supabase } from "../lib/supabase";

import ResumeManager from
  "../components/resume/ResumeManager";

export default function ResumeAdmin() {
  const [session, setSession] =
    useState<Session | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;

      setSession(data.session);

      if (error) setError(error.message);

      setLoading(false);
    });

    const { data } =
      supabase.auth.onAuthStateChange(
        (_event, nextSession) => {
          setSession(nextSession);
          setLoading(false);
        },
      );

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function handleLogin(event: FormEvent) {
    event.preventDefault();

    setSubmitting(true);
    setError("");

    try {
      const { error } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (error) throw error;

      setPassword("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) setError(error.message);
  }

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <LoaderCircle
          className="animate-spin text-primary"
          size={32}
        />
      </div>
    );
  }

  return (
    <section className="min-h-[80vh] px-6 py-20">
      <div className="mx-auto max-w-xl">
        {session ? (
          <>
            <div
              className="
                mb-8 flex items-center
                justify-between gap-4
              "
            >
              <div>
                <p className="font-mono text-xs text-primary">
                  PORTFOLIO ADMIN
                </p>

                <h1 className="mt-2 font-display text-3xl font-bold">
                  Dashboard.
                </h1>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="
                  flex items-center gap-2
                  rounded-xl border border-white/10
                  px-4 py-3 text-sm
                  hover:text-primary
                "
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>

            {error && (
              <p role="alert" className="mb-4 text-red-400">
                {error}
              </p>
            )}

            <ResumeManager />
          </>
        ) : (
          <form
            onSubmit={handleLogin}
            className="
              space-y-5 rounded-[30px]
              border border-white/10
              bg-surface/80 p-8 backdrop-blur-xl
            "
          >
            <div
              className="
                flex size-16 items-center
                justify-center rounded-2xl
                bg-primary/10 text-primary
              "
            >
              <LockKeyhole size={28} />
            </div>

            <h1 className="font-display text-4xl font-bold">
              Admin Login
              <span className="text-primary">.</span>
            </h1>

            <p className="text-sm text-muted">
              Sign in to manage your portfolio résumé.
            </p>

            <label className="block text-sm">
              Email Address

              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="
                  mt-2 w-full rounded-xl
                  border border-white/10
                  bg-background p-4 outline-none
                  focus:border-primary
                "
              />
            </label>

            <label className="block text-sm">
              Password

              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="
                  mt-2 w-full rounded-xl
                  border border-white/10
                  bg-background p-4 outline-none
                  focus:border-primary
                "
              />
            </label>

            {error && (
              <p role="alert" className="text-sm text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="
                w-full rounded-xl bg-primary
                py-4 font-bold text-background
                disabled:opacity-50
              "
            >
              {submitting ? "Signing In..." : "Sign In"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}