import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { cancellationPolicy } from "@/lib/cancellationPolicy";

// Add a real support address or a working form here before launch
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
      </main>
      <Footer />
    </div>
  );
}
