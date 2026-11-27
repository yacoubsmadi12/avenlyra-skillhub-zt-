import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AlertCircle, LockKeyhole, ShieldCheck, UsersRound } from "lucide-react";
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
  const localLogin = trpc.auth.localLogin.useMutation({
    onSuccess: result => {
      if (result.success) window.location.reload();
      else setLocalError(result.error);
    },
    onError: mutationError => setLocalError(mutationError.message),
  });
  const submitLocalLogin = (event: React.FormEvent) => {
    event.preventDefault();
    setLocalError("");
    localLogin.mutate({ email, password, organizationSlug });
  };
  const useDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setLocalError("");
    localLogin.mutate({ email: demoEmail, password: demoPassword, organizationSlug: "demo" });
  };
  const loginError = error instanceof Error ? error.message : "";

  return (
    <div className="login-scene relative min-h-screen overflow-hidden bg-[#062b45] text-white">
      <div className="login-orb login-orb-one" />
      <div className="login-orb login-orb-two" />
      <div className="login-grid" />
      <div className="relative mx-auto flex min-h-screen max-w-[1280px] items-center justify-center gap-8 px-5 py-8 lg:justify-between lg:px-8 xl:gap-12">
        <section className="hidden w-[360px] shrink-0 lg:block">
          <div className="flex items-center gap-4"><BrandMark /><div><div className="text-2xl font-extrabold tracking-[-.04em]">Avenlyra</div><div className="text-4xl font-black leading-none tracking-[-.06em] text-[#20d3c4]">SkillHub</div></div></div>
          <h1 className="mt-14 max-w-md text-4xl font-extrabold leading-[1.06] tracking-[-.05em]">Discover Skills &amp; Expertise<br />Across Your Organization</h1>
          <div className="mt-8 h-1 w-20 rounded-full bg-[#20d3c4]" />
          <p className="mt-4 text-2xl font-semibold text-[#8dece4]">Who knows what?</p>
          <div className="relative mt-12 h-32 w-44 opacity-80"><div className="absolute left-1 top-14 h-px w-40 rotate-[-18deg] bg-[#4d91ae]/70" /><div className="absolute left-2 top-14 h-px w-36 rotate-[28deg] bg-[#4d91ae]/70" /><UsersRound className="absolute left-0 top-16 h-12 w-12 text-[#19c8c0]" /><UsersRound className="absolute left-16 top-0 h-11 w-11 text-[#75dce0]" /><UsersRound className="absolute right-0 top-12 h-12 w-12 text-[#19c8c0]" /></div>
        </section>
        <div className="login-composite w-full max-w-[430px] lg:flex lg:max-w-none">
          <div className="hidden shrink-0 lg:block">
            <div className="login-network-frame login-network-panel h-[390px] w-[224px] xl:h-[410px] xl:w-[246px]"><img src="/login-network.png" alt="People connected through organizational knowledge" className="h-full w-full object-cover" /></div>
          </div>
        <section className="w-full max-w-[430px]">
          <div className="mb-5 flex items-center gap-3 lg:hidden"><BrandMark /><div><div className="text-lg font-extrabold">Avenlyra</div><div className="text-xl font-black text-[#20d3c4]">SkillHub</div></div></div>
          <div className="login-card rounded-[24px] border border-slate-200/80 bg-[#f8fbfd] p-7 text-slate-900 shadow-[0_30px_80px_rgba(0,0,0,.3)] sm:p-9">
            <div className="flex items-center justify-center gap-2 text-[#079f9a]"><BrandMark /><div className="text-lg font-extrabold leading-none">Avenlyra<br /><span className="text-2xl text-[#09a9a8]">SkillHub</span></div></div>
            <h2 className="mt-8 text-center text-2xl font-extrabold tracking-[-.04em] text-[#12364a]">Welcome Back</h2>
            <p className="mt-2 text-center text-xs leading-5 text-slate-500">Find the right expertise, connect with colleagues,<br />and unlock internal knowledge.</p>
            {(loginError || localError) && <div className="mt-5 flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><span>{loginError || localError}</span></div>}
            <form onSubmit={submitLocalLogin} className="mt-6 space-y-3">
              <div><Label htmlFor="email" className="sr-only">Email Address</Label><Input id="email" type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="✉  Email Address" className="h-11 rounded-lg bg-white" required /></div>
              <div><Label htmlFor="password" className="sr-only">Password</Label><Input id="password" type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="♙  Password" className="h-11 rounded-lg bg-white" required /></div>
              <div><Label htmlFor="org" className="sr-only">Organization</Label><Input id="org" value={organizationSlug} onChange={event => setOrganizationSlug(event.target.value)} placeholder="Organization slug" className="h-9 rounded-lg bg-white text-xs" /></div>
              <div className="flex items-center justify-between px-1 text-[11px] text-slate-500"><label className="flex items-center gap-2"><input type="checkbox" className="h-3.5 w-3.5 rounded border-slate-300" />Remember Me</label><span className="cursor-default text-slate-400">Forgot Password?</span></div>
              <Button type="submit" disabled={localLogin.isPending} className="h-11 w-full rounded-lg bg-[#09aaa5] text-sm font-bold text-white shadow-[0_6px_16px_rgba(9,170,165,.2)] hover:bg-[#078f8b]">{localLogin.isPending ? "Signing in…" : "Sign In"}</Button>
            </form>
            <div className="mt-6 flex items-center justify-center gap-2 text-[10px] text-slate-400"><ShieldCheck className="h-3.5 w-3.5 text-[#09aaa5]" />Secure Email/Password sign-in</div>
            <div className="mt-5 border-t border-slate-200 pt-4 text-center text-[10px] text-slate-400">Demo access: use the seeded Demo accounts listed in the project README.</div>
          </div>
          <p className="mt-5 text-center text-[10px] leading-5 text-[#8eafb4]">Access is limited to invited members of your organization.</p>
        </section>
        </div>
      </div>
    </div>
  );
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
