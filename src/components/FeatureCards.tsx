import { Search, MessageSquare, Calendar, Star, CreditCard, Bell } from 'lucide-react';

const features = [
  {
    icon: Search,
    title: 'Search',
    description: 'Find a space by salon name, city or address',
  },
  {
    icon: MessageSquare,
    title: 'Direct messaging',
    description: 'Message salon owners about terms and details',
  },
  {
    icon: Calendar,
    title: 'Day booking',
    description: "Book one day or several, within the salon's available dates",
  },
  {
    icon: Star,
    title: 'Reviews and ratings',
    description: 'Make informed decisions based on verified reviews from other stylists',
  },
  {
    icon: CreditCard,
    title: 'Secure payments',
    description: 'Pay online through Stripe',
  },
  {
    icon: Bell,
    title: 'Confirmations',
    description: 'Email confirmations when a booking is made',
  },
];

const FeatureCards = () => (
  <section id="features" className="border-y bg-secondary/50 px-4 sm:px-6 py-16 md:py-24">
    <div className="container mx-auto max-w-6xl">
      <h2 className="text-3xl font-display font-medium text-center mb-12">What you can do</h2>
      <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <li key={feature.title} className="flex flex-col items-center gap-3 text-center">
            <feature.icon className="h-5 w-5 shrink-0 text-muted-foreground" strokeWidth={1.5} />
            <div>
              <h3 className="font-medium mb-1">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default FeatureCards;
