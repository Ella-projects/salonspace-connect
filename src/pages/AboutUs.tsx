import { Link } from "react-router-dom";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";

export default function AboutUs() {
  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <main className="container mx-auto max-w-2xl px-4 pt-32 pb-16 md:pt-40 md:pb-24">
        <h1 className="text-4xl font-display font-medium mb-6">About Beauty Connect</h1>
        <div className="space-y-4 text-lg text-muted-foreground">
          <p>
            Beauty Connect is for renting salon chairs by the day. Salon owners with space to
            spare list it with a day rate, and hairdressers who need somewhere to work book it.
          </p>
          <p>
            Hairdressers pick their dates and pay online through Stripe. Both sides get an email
            confirmation and can message each other about the details.
          </p>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" className="bg-accent hover:bg-accent/90" asChild>
            <Link to="/auth/signup">Create account</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/contact">Common questions</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
