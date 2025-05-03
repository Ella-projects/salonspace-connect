
import React from 'react';
import { 
  Search, 
  Building, 
  CalendarCheck, 
  MessageSquare, 
  Sparkles 
} from 'lucide-react';

const CustomFeatureCards = () => {
  const features = [
    {
      icon: <Search className="h-6 w-6 text-accent" />,
      title: "Find Perfect Spaces",
      description: "Browse hundreds of salon spaces tailored to your needs and style preferences."
    },
    {
      icon: <Building className="h-6 w-6 text-accent" />,
      title: "List Your Salon",
      description: "Salon owners can list their available spaces and get discovered by top professionals."
    },
    {
      icon: <CalendarCheck className="h-6 w-6 text-accent" />,
      title: "Flexible Schedules",
      description: "Choose from daily, weekly, or monthly rental options that fit your work style."
    },
    {
      icon: <MessageSquare className="h-6 w-6 text-accent" />,
      title: "Direct Communication",
      description: "Connect directly with salon owners to discuss details before making decisions."
    },
    {
      icon: <Sparkles className="h-6 w-6 text-accent" />,
      title: "Verified Reviews",
      description: "Read authentic reviews from other hairdressers who've used the spaces."
    }
  ];

  return (
    <section id="features" className="py-16 md:py-24 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold font-display md:text-4xl mb-4">Why Choose SalonSpace Connect</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            We make finding and booking salon spaces simple, transparent, and stress-free
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300 animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="bg-accent/10 rounded-full p-3 w-12 h-12 flex items-center justify-center mb-4">
                {feature.icon}
              </div>
              <h3 className="text-xl font-medium mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CustomFeatureCards;
