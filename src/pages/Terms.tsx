import { Link } from "react-router-dom";
import LegalPage from "@/components/LegalPage";
import { cancellationPolicy } from "@/lib/cancellationPolicy";

// Draft. Have it checked, and add the legal name and address of whoever runs the service.
export default function Terms() {
  return (
    <LegalPage
      title="Terms of use"
      updated="6 December 2026"
      sections={[
        {
          heading: "What Beauty Connect is",
          body: (
            <p>
              Beauty Connect is a place where salon owners list chairs and hairdressers book them
              by the day. The rental is between the salon owner and the hairdresser. We are not
              their employer, agent or a party to the rental, and we do not supervise the work.
            </p>
          ),
        },
        {
          heading: "Your account",
          body: (
            <p>
              Give accurate details and keep your password private. You are responsible for what
              happens on your account. You must be allowed to work in the UK and, for
              hairdressers, hold the qualifications and insurance your work needs.
            </p>
          ),
        },
        {
          heading: "Salon owners",
          body: (
            <p>
              Your listing must be accurate, including the rate, dates, number of chairs and what
              is included. You must have the right to let the space, keep it safe, and honour
              confirmed bookings. Payments reach you through your connected Stripe account.
            </p>
          ),
        },
        {
          heading: "Hairdressers",
          body: (
            <p>
              You work as a self-employed professional and are responsible for your own tax,
              insurance and clients. Treat the salon, its equipment and its staff with care.
            </p>
          ),
        },
        {
          heading: "Fees and payment",
          body: (
            <p>
              Hairdressers pay the salon's day rate plus a 10% service fee when they book.
              Payments are taken by Stripe, and the salon's share goes to the salon owner.
            </p>
          ),
        },
        {
          heading: "Cancellations and refunds",
          body: <p>{cancellationPolicy}</p>,
        },
        {
          heading: "What is not allowed",
          body: (
            <p>
              No false listings or details, no harassment, and no use of the site to break the law.
              We may suspend accounts that do.
            </p>
          ),
        },
        {
          heading: "Our responsibility",
          body: (
            <p>
              We run the site with reasonable care but cannot promise it will always be available
              or error free. We are not responsible for what happens between salon owners and
              hairdressers, except where the law does not allow us to limit our liability.
            </p>
          ),
        },
        {
          heading: "Changes and contact",
          body: (
            <p>
              We may update these terms, and will change the date above when we do. Questions can
              go through our <Link to="/contact" className="underline">contact form</Link>. These
              terms are governed by the law of England and Wales.
            </p>
          ),
        },
      ]}
    />
  );
}
