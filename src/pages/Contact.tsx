import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { cancellationPolicy } from "@/lib/cancellationPolicy";

const questions = [
  {
    question: "How does Beauty Connect work?",
    answer:
      "Salon owners list their space with a day rate. Hairdressers choose a salon, pick their dates and pay online.",
  },
  {
    question: "What does it cost?",
    answer:
      "Creating an account is free. Hairdressers pay the salon's day rate plus a 10% service fee when they book.",
  },
  {
    question: "How do I list my salon?",
    answer:
      "Sign up as a salon owner, connect a Stripe account from your dashboard, then add your salon with its rate and available dates.",
  },
  {
    question: "Can I cancel a booking?",
    answer: cancellationPolicy,
  },
  {
    question: "How are payments handled?",
    answer:
      "Hairdressers pay through Stripe when they book. The salon's share goes to the owner's connected Stripe account.",
  },
];

function ContactForm() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const { toast } = useToast();

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSending(true);
    const { error } = await supabase.functions.invoke("send-contact-message", {
      body: Object.fromEntries(form),
    });
    setSending(false);
    if (error) {
      const body = await (error as any).context?.json?.().catch(() => null);
      toast({
        title: "Message not sent",
        description: body?.error || "Please try again",
        variant: "destructive",
      });
      return;
    }
    setSent(true);
  };

  if (sent) {
    return <p className="text-muted-foreground">Thanks, your message has been sent. We will reply by email.</p>;
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="contact-name">Name</Label>
        <Input id="contact-name" name="name" required maxLength={100} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-email">Email</Label>
        <Input id="contact-email" name="email" type="email" required maxLength={200} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea id="contact-message" name="message" required minLength={10} maxLength={3000} className="min-h-[140px]" />
      </div>
      {/* Hidden from people; bots fill it in */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <Button type="submit" disabled={sending}>{sending ? "Sending..." : "Send message"}</Button>
    </form>
  );
}

export default function Contact() {
  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <main className="container mx-auto max-w-2xl px-4 pt-32 pb-16 md:pt-40 md:pb-24">
        <h1 className="text-4xl font-display font-medium mb-8">Common questions</h1>
        <dl className="divide-y border-y">
          {questions.map(({ question, answer }) => (
            <div key={question} className="py-6">
              <dt className="font-medium mb-2">{question}</dt>
              <dd className="text-muted-foreground">{answer}</dd>
            </div>
          ))}
        </dl>
        <h2 className="mt-12 mb-4 text-2xl font-display font-medium">Still have a question?</h2>
        <ContactForm />
        <p className="mt-8 text-sm text-muted-foreground">
          <Link to="/privacy" className="underline">Privacy</Link> · <Link to="/terms" className="underline">Terms</Link>
        </p>
      </main>
      <Footer />
    </div>
  );
}
