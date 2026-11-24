import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AlertCircle, ArrowRight, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { DashboardLayoutSkeleton } from "./components/DashboardLayoutSkeleton";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";

function BrandMark() {
  return <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#18b9aa] shadow-[0_0_28px_rgba(24,185,170,.28)]"><div className="relative h-5 w-5 rotate-45 rounded-[6px] border-[3px] border-[#062b36]"><span className="absolute -left-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#d4fff9]" /></div></div>;
}

function LoginPage({ error }: { error?: unknown }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [organizationSlug, setOrganizationSlug] = useState("demo");
  const [localError, setLocalError] = useState("");
  const localLogin = trpc.auth.localLogin.useMutation({ onSuccess: result => { if (result.success) window.location.reload(); else setLocalError(result.error); }, onError: mutationError => setLocalError(mutationError.message) });
  const submitLocalLogin = (event: React.FormEvent) => { event.preventDefault(); setLocalError(""); localLogin.mutate({ email, password, organizationSlug }); };
  const useDemo = (demoEmail: string, demoPassword: string) => { setEmail(demoEmail); setPassword(demoPassword); localLogin.mutate({ email: demoEmail, password: demoPassword, organizationSlug: "demo" }); };
  const loginError = error instanceof Error ? error.message : "";
  return <div className="relative min-h-screen overflow-hidden bg-[#062d3a] text-white"><div className="absolute inset-0 opacity-40" style={{ backgroundImage: "radial-gradient(circle at 15% 20%, rgba(32,199,181,.32), transparent 28%), radial-gradient(circle at 90% 80%, rgba(60,123,230,.24), transparent 30%), linear-gradient(135deg, transparent 32%, rgba(255,255,255,.035) 32%, transparent 33%, transparent 56%, rgba(255,255,255,.025) 56%, transparent 57%)" }} /><div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-5 py-10 lg:justify-between lg:gap-16"><section className="hidden max-w-xl lg:block"><div className="flex items-center gap-3"><BrandMark /><div><div className="text-base font-extrabold tracking-[.24em]">AVENLYRA</div><div className="text-[10px] font-semibold tracking-[.32em] text-[#70ded4]">SKILLHUB</div></div></div><div className="mt-20"><div className="mb-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.22em] text-[#70ded4]"><Sparkles className="h-3.5 w-3.5" />Organizational knowledge, in motion</div><h1 className="max-w-lg text-5xl font-extrabold leading-[1.04] tracking-[-.055em]">Make expertise easier to find.</h1><p className="mt-6 max-w-md text-base leading-7 text-[#a4c1c6]">SkillHub connects people, practical knowledge, and the next useful conversation inside your organization.</p></div></section><section className="w-full max-w-md"><div className="mb-8 flex items-center gap-3 lg:hidden"><BrandMark /><div><div className="text-sm font-extrabold tracking-[.22em]">AVENLYRA</div><div className="text-[9px] font-semibold tracking-[.3em] text-[#70ded4]">SKILLHUB</div></div></div><div className="rounded-[28px] border border-white/10 bg-white p-7 text-slate-900 shadow-[0_30px_80px_rgba(0,0,0,.22)] sm:p-9"><div className="mb-6 grid h-11 w-11 place-items-center rounded-2xl bg-[#e8faf7] text-[#0a9d94]"><LockKeyhole className="h-5 w-5" /></div><div className="text-[10px] font-bold uppercase tracking-[.2em] text-[#0a9d94]">Private workspace</div><h2 className="mt-2 text-2xl font-extrabold tracking-[-.045em] text-[#16303f]">Sign in to SkillHub</h2><p className="mt-2 text-sm leading-6 text-slate-500">Use Email/Password or your organization account.</p>{(loginError || localError) && <div className="mt-5 flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><span>{loginError || localError}</span></div>}<form onSubmit={submitLocalLogin} className="mt-6 space-y-3"><div><Label htmlFor="org" className="text-xs">Organization</Label><Input id="org" value={organizationSlug} onChange={event => setOrganizationSlug(event.target.value)} placeholder="demo" /></div><div><Label htmlFor="email" className="text-xs">Email</Label><Input id="email" type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@company.com" required /></div><div><Label htmlFor="password" className="text-xs">Password</Label><Input id="password" type="password" value={password} onChange={event => setPassword(event.target.value)} required /></div><Button type="submit" disabled={localLogin.isPending} className="h-11 w-full rounded-xl bg-[#073b4c] text-sm font-bold text-white">{localLogin.isPending ? "Signing in…" : "Sign in with Email/Password"}</Button></form><div className="my-5 flex items-center gap-3 text-[10px] text-slate-400"><span className="h-px flex-1 bg-slate-200" />Demo accounts<span className="h-px flex-1 bg-slate-200" /></div><div className="grid grid-cols-3 gap-2"><Button type="button" variant="outline" className="text-[10px]" onClick={() => useDemo("admin@demo.skillhub.local", "DemoAdmin123!")}>Admin</Button><Button type="button" variant="outline" className="text-[10px]" onClick={() => useDemo("employee@demo.skillhub.local", "DemoEmployee123!")}>Employee</Button><Button type="button" variant="outline" className="text-[10px]" onClick={() => useDemo("mentor@demo.skillhub.local", "DemoMentor123!")}>Mentor</Button></div><Button variant="ghost" className="mt-4 w-full text-xs" onClick={() => startLogin()}>Continue with Manus OAuth <ArrowRight className="ml-2 h-4 w-4" /></Button><div className="mt-6 flex items-center justify-center gap-2 text-[10px] text-slate-400"><ShieldCheck className="h-3.5 w-3.5 text-[#0a9d94]" />Secure sign-in powered by Avenlyra</div></div><p className="mt-5 text-center text-[10px] leading-5 text-[#8eafb4]">Access is limited to invited members of your organization.</p></section></div></div>;
}

function Router() {
  return <Switch><Route path="/" component={Home} /><Route path="/404" component={NotFound} /><Route component={NotFound} /></Switch>;
}

function AuthGate() {
  const { loading, user, error } = useAuth();
  if (loading) return <DashboardLayoutSkeleton />;
  if (!user) return <LoginPage error={error} />;
  return <Router />;
}

function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster /><AuthGate /></TooltipProvider></ThemeProvider></ErrorBoundary>;
}

export default App;
