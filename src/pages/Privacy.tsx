import { Link } from "react-router-dom";
import LegalPage from "@/components/LegalPage";

// Draft. Have it checked, and add the legal name and address of whoever runs the service.
export default function Privacy() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="6 December 2026"
      sections={[
        {
          heading: "Who this covers",
          body: (
            <p>
              Beauty Connect lets salon owners rent out chairs and hairdressers book them. This
              page explains what we collect and why. Questions can go through our{" "}
              <Link to="/contact" className="underline">contact form</Link>.
            </p>
          ),
        },
        {
          heading: "What we collect",
          body: (
            <ul className="list-disc space-y-1 pl-5">
              <li>Your name, email address and whether you are a salon owner or a hairdresser</li>
              <li>Anything you add to your profile, such as a phone number, bio and photos</li>
              <li>Salon listings: name, address, rate, availability and photos</li>
              <li>Bookings, payments and cancellations, and the messages you send through the site</li>
              <li>Reviews you write, which are public and show your first name</li>
              <li>
                Insurance, qualification and other documents you choose to upload. People you have
                an active booking with can open them. We do not check them
              </li>
            </ul>
          ),
        },
        {
          heading: "How we use it",
          body: (
            <p>
              To run your account, take and pay out bookings, send confirmation and cancellation
              emails, let you message the other person in a booking, and keep the service secure.
              We do not sell your information.
            </p>
          ),
        },
        {
          heading: "Who sees it",
          body: (
            <>
              <p>
                Salon listings are public. A hairdresser and a salon owner can see each other's
                name and email once they have a booking or conversation together.
              </p>
              <p>We use these services to run the site, and they handle data for us:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>Supabase, for the database, sign-in and file storage</li>
                <li>Stripe, for payments and for paying salon owners. Card details go to Stripe, not to us</li>
                <li>Resend, for sending emails</li>
                <li>Our hosting provider, to serve the website</li>
              </ul>
            </>
          ),
        },
        {
          heading: "How long we keep it",
          body: (
            <p>
              We keep your account while it is open. Records of bookings and payments are kept
              for as long as the law requires us to keep financial records.
            </p>
          ),
        },
        {
          heading: "Your rights",
          body: (
            <p>
              You can ask to see, correct or delete your information, or object to how we use it.
              Contact us and we will reply. You can also complain to the Information
              Commissioner's Office.
            </p>
          ),
        },
      ]}
    />
  );
}
