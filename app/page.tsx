import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          VoiceThru AI
        </h1>
        <p className="text-lg text-muted-foreground">
          Order with your voice. Powered by AI.
        </p>
      </div>
      <div className="flex gap-3">
        <Button asChild variant="outline" size="lg">
          <Link href="/dashboard">Dashboard</Link>
        </Button>
        <Button asChild size="lg">
          <Link href="/order">Start Order</Link>
        </Button>
      </div>
    </div>
  );
}
