import { Link } from "react-router-dom";
import Logo from "@/components/Logo";

// The centred card the password pages sit in
export default function AuthShell({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-background">
      <Link to="/" className="mb-8">
        <Logo />
      </Link>
      <div className="w-full max-w-md rounded-lg border border-border/50 bg-card p-6 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-medium">{title}</h1>
          <p className="mt-2 text-muted-foreground">{intro}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
