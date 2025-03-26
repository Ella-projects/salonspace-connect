
import { useInView } from '@/lib/animations';
import { Search, MessageSquare, Calendar, Star, CreditCard, Bell } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

const features = [
  {
    icon: Search,
    title: 'Advanced Search',
    description: 'Find the perfect workspace with filters for location, price, and amenities.',
    color: 'bg-purple-50',
    iconColor: 'text-accent',
  },
  {
    icon: MessageSquare,
    title: 'Direct Messaging',
    description: 'Communicate seamlessly with salon owners to discuss terms and details.',
    color: 'bg-blue-50',
    iconColor: 'text-blue-500',
  },
  {
    icon: Calendar,
    title: 'Booking System',
    description: 'Reserve your space with an integrated calendar for availability management.',
    color: 'bg-green-50',
    iconColor: 'text-green-500',
  },
  {
    icon: Star,
    title: 'Reviews & Ratings',
    description: 'Make informed decisions based on verified reviews from other stylists.',
    color: 'bg-amber-50',
    iconColor: 'text-amber-500',
  },
  {
    icon: CreditCard,
    title: 'Secure Payments',
    description: 'Handle transactions safely with our integrated payment processing.',
    color: 'bg-rose-50',
    iconColor: 'text-rose-500',
  },
  {
    icon: Bell,
    title: 'Notifications',
    description: 'Stay updated with alerts for messages, bookings, and important events.',
    color: 'bg-indigo-50',
    iconColor: 'text-indigo-500',
  },
];

const FeatureCards = () => {
  const [ref, isInView] = useInView({ threshold: 0.1 });
  const isMobile = useIsMobile();

  return (
    <section id="features" className="py-16 sm:py-20 md:py-24 px-4 sm:px-6 bg-secondary/50" ref={ref}>
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold mb-4 md:mb-5">
            Everything You Need in One Platform
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Streamlined tools to connect, communicate, and close deals between salon owners and hairdressers
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`glass-card rounded-xl p-6 md:p-7 transition-all duration-500 transform h-full flex flex-col ${
                isInView
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-10'
              }`}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <div className={`${feature.color} p-3 rounded-lg inline-block mb-4`}>
                <feature.icon className={`h-5 w-5 ${feature.iconColor}`} />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-sm sm:text-base text-muted-foreground flex-grow">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureCards;
