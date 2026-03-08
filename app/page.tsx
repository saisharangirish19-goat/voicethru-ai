import Link from "next/link";
import Image from "next/image";
import { Mic, ChefHat, Globe, ArrowRight, Store } from "lucide-react";
import { auth0 } from "@/lib/auth0";
import { ProfileDropdown } from "@/components/profile-dropdown";

export default async function Page() {
  const session = await auth0.getSession();
  return (
    <div className="min-h-svh bg-white text-foreground">

      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-neutral-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-neutral-900 flex items-center justify-center">
              <Mic className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">VoiceThru AI</span>
          </div>
          {session ? (
            <ProfileDropdown
              email={session.user.email!}
              name={session.user.name}
              picture={session.user.picture}
            />
          ) : (
            <Link
              href="/auth/login"
              className="rounded-full border border-neutral-200 px-4 py-2 text-sm font-semibold text-foreground transition-all hover:bg-neutral-50 hover:shadow-sm active:scale-95"
            >
              Sign in
            </Link>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-36 pb-24 px-6">
        <div className="max-w-4xl mx-auto text-center">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-4 py-1.5 text-xs font-medium text-muted-foreground mb-8">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
            Hack Canada 2026
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] mb-6">
            The real-time voice agent
            <br />
            for{" "}
            <span className="relative inline-block text-neutral-900">
              every drive-thru
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
                <path d="M2 9 Q75 2 150 9 Q225 16 298 9" stroke="#6366f1" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
              </svg>
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Just speak. The AI takes your order, customizes it, and sends it to the kitchen  in real time, in any language.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
            <Link
              href="/order"
              className="group flex items-center gap-2.5 rounded-full bg-neutral-900 px-7 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:bg-neutral-700 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
            >
              <Mic className="h-4 w-4" />
              Try the Demo
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <p className="text-xs text-muted-foreground">
            Demo powered by a McDonald's store configuration
          </p>
        </div>

        {/* Hero visual */}
        <div className="max-w-3xl mx-auto mt-16 relative">
          <div className="rounded-2xl border border-neutral-200 shadow-2xl overflow-hidden bg-white">
            {/* Fake browser bar */}
            <div className="flex items-center gap-1.5 px-4 py-3 bg-neutral-50 border-b border-neutral-100">
              <div className="h-3 w-3 rounded-full bg-red-400" />
              <div className="h-3 w-3 rounded-full bg-yellow-400" />
              <div className="h-3 w-3 rounded-full bg-green-400" />
              <div className="ml-3 flex-1 rounded-md bg-neutral-200 px-3 py-1 text-xs text-muted-foreground">
                voicethru.ai/order
              </div>
            </div>
            {/* Mock order page */}
            <div className="p-6 bg-neutral-50">
              {/* Mock header  shows it's configurable */}
              <div className="rounded-xl mb-4 px-4 py-3 flex items-center justify-between bg-neutral-900">
                <div className="flex items-center gap-3">
                  <Image src="/mcdonalds-logo.webp" alt="" width={26} height={26} />
                  <div>
                    <p className="text-sm font-bold text-white">McDonald's</p>
                    <p className="text-[10px] text-white/60">Any restaurant. Same platform.</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-1">
                  <span className="text-[10px] font-semibold text-white/80">EN</span>
                  <span className="text-[10px] text-white/30">|</span>
                  <span className="text-[10px] text-white/50">FR</span>
                </div>
              </div>
              {/* Mock product grid */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { name: "Big Mac", price: "$7.49", emoji: "🍔" },
                  { name: "McCrispy", price: "$7.99", emoji: "🍗", highlight: true },
                  { name: "Fries", price: "$3.29", emoji: "🍟" },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="rounded-xl border bg-white p-3 text-center transition-all"
                    style={item.highlight ? {
                      boxShadow: '0 4px 16px -2px rgba(99,102,241,0.25), 0 0 0 2px #6366f1',
                      transform: 'translateY(-3px)',
                    } : {}}
                  >
                    <div className="text-3xl mb-1">{item.emoji}</div>
                    <p className="text-xs font-semibold truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.price}</p>
                  </div>
                ))}
              </div>
              {/* Mock voice pill */}
              <div className="flex justify-end">
                <div className="flex items-center gap-2.5 rounded-full border bg-white shadow-lg px-4 py-2">
                  <div className="flex items-end gap-[2px] h-4">
                    {[0.5, 1, 0.7, 0.9, 0.6].map((h, i) => (
                      <div
                        key={i}
                        className="w-1 rounded-full landing-voice-bar bg-indigo-500"
                        style={{
                          height: `${h * 100}%`,
                          animationDelay: `${i * 120}ms`,
                        }}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-medium">Listening...</span>
                </div>
              </div>
            </div>
          </div>
          {/* Subtle glow */}
          <div className="absolute -inset-4 -z-10 rounded-3xl bg-indigo-100 blur-3xl opacity-40" />
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 bg-neutral-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-500 mb-3">
              Platform Features
            </p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Built for the modern drive-thru
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Mic,
                title: "Natural Voice Ordering",
                desc: "Customers speak naturally. The AI understands context, handles corrections, and manages customizations in real time.",
                color: "#6366f1",
                bg: "#eef2ff",
              },
              {
                icon: Globe,
                title: "Multilingual",
                desc: "Automatically detects and switches language mid-conversation. English and French out of the box.",
                color: "#0ea5e9",
                bg: "#f0f9ff",
              },
              {
                icon: ChefHat,
                title: "Live Kitchen Display",
                desc: "Orders route to the kitchen the instant they're confirmed. Real-time status updates from draft to ready.",
                color: "#f59e0b",
                bg: "#fffbeb",
              },
              {
                icon: Store,
                title: "Any Restaurant",
                desc: "Drop in your menu, configure your store, and the agent is ready. No retraining, no complex setup.",
                color: "#10b981",
                bg: "#ecfdf5",
              },
            ].map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="rounded-2xl border border-neutral-200 bg-white p-6 hover:shadow-md transition-shadow">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: bg }}>
                  <Icon className="h-5 w-5" style={{ color }} />
                </div>
                <h3 className="font-bold mb-2 text-base">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-500 mb-3">
            How it works
          </p>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-14">
            Order in 3 simple steps
          </h2>

          <div className="space-y-4">
            {[
              { step: "01", title: "Tap the mic", desc: "Customer taps the microphone button to start a voice session with the AI agent." },
              { step: "02", title: "Speak the order", desc: "The AI takes the order, handles customizations, upsells sides and drinks  all through natural conversation." },
              { step: "03", title: "Confirm & kitchen gets it", desc: "Customer confirms, order is placed instantly, and the kitchen display updates in real time." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex items-start gap-5 rounded-2xl border border-neutral-100 bg-neutral-50 p-6 text-left">
                <span className="shrink-0 text-3xl font-black leading-none text-neutral-200">{step}</span>
                <div>
                  <h3 className="font-bold mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto rounded-3xl bg-neutral-900 px-8 py-14 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-indigo-500/10 -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 h-48 w-48 rounded-full bg-indigo-500/10 translate-y-1/2 -translate-x-1/2" />
          <div className="relative">
            <div className="mx-auto mb-5 h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center">
              <Mic className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-3">
              See it in action
            </h2>
            <p className="text-white/60 mb-8 text-base">
              Try our live McDonald's demo  no sign up required.
            </p>
            <Link
              href="/order"
              className="inline-flex items-center gap-2.5 rounded-full bg-white px-8 py-3.5 text-base font-bold text-neutral-900 transition-all hover:scale-105 active:scale-95"
            >
              <Mic className="h-4 w-4" />
              Start Voice Order
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-100 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md bg-neutral-900 flex items-center justify-center">
              <Mic className="h-3 w-3 text-white" />
            </div>
            <span className="text-sm font-semibold">VoiceThru AI</span>
            <span className="text-sm text-muted-foreground"> Hack Canada 2026</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Built with ElevenLabs · Firebase · Next.js
          </p>
        </div>
      </footer>

    </div>
  );
}
