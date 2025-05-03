
import { useInView } from '@/lib/animations';
import { useIsMobile } from '@/hooks/use-mobile';

const steps = [
  {
    number: '01',
    title: 'Create Your Profile',
    description: 'Sign up and customize your profile as a salon owner or hairdresser with your expertise and requirements.',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1760&q=80',
  },
  {
    number: '02',
    title: 'List or Search',
    description: 'Salon owners can list their available spaces while stylists can search based on their specific needs.',
    image: 'https://images.unsplash.com/photo-1470259078422-826894b933aa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1738&q=80',
  },
  {
    number: '03',
    title: 'Connect & Communicate',
    description: 'Use our messaging system to discuss details, arrange viewings, and negotiate terms.',
    image: 'https://images.unsplash.com/photo-1595867818082-083862f3d630?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1742&q=80',
  },
  {
    number: '04',
    title: 'Book & Pay',
    description: 'Secure your space with our booking system and handle payments safely through our platform.',
    image: 'https://images.unsplash.com/photo-1607008829749-c7c509288d02?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1548&q=80',
  },
];

const HowItWorks = () => {
  const [ref, isInView] = useInView({ threshold: 0.1 });
  const isMobile = useIsMobile();

  return (
    <section id="how-it-works" className="py-16 sm:py-20 md:py-24 px-4 sm:px-6" ref={ref}>
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold mb-4 md:mb-5">
            How SalonSpace Works
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            A simple process to connect salon owners with hairdressers in just a few steps
          </p>
        </div>

        <div className="space-y-16 md:space-y-24">
          {steps.map((step, index) => (
            <div 
              key={index}
              className={`flex flex-col ${
                index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
              } gap-8 md:gap-12 items-center transition-all duration-700 transform ${
                isInView
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-20'
              }`}
              style={{ transitionDelay: `${index * 150}ms` }}
            >
              <div className="lg:w-1/2 max-w-xl">
                <div className="mb-4 md:mb-5">
                  <span className="inline-block text-sm font-semibold text-accent bg-accent/5 px-3 py-1 rounded-full">
                    {step.number}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl md:text-3xl font-display font-bold mb-4 md:mb-5">
                  {step.title}
                </h3>
                <p className="text-base sm:text-lg text-muted-foreground">
                  {step.description}
                </p>
              </div>
              <div className="lg:w-1/2">
                <div className="relative rounded-xl md:rounded-2xl overflow-hidden aspect-[4/3] md:aspect-video shadow-softer">
                  <img
                    src={step.image}
                    alt={step.title}
                    className="object-cover w-full h-full transform transition-transform duration-700 hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
