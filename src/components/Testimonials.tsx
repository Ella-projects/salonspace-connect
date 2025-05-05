
import { useRef, useEffect } from 'react';
import { useInView } from '@/lib/animations';
import { useIsMobile } from '@/hooks/use-mobile';

const testimonials = [
  {
    quote: "Beauty Connect helped me find the perfect chair rental in a prime location. The booking process was seamless, and I was able to grow my client base within weeks.",
    author: "Alex Johnson",
    role: "Independent Stylist",
    avatar: "https://randomuser.me/api/portraits/women/32.jpg",
  },
  {
    quote: "As a salon owner, I was struggling to fill empty chairs during slow periods. Beauty Connect connected me with qualified stylists who now rent my space regularly.",
    author: "Michael Chen",
    role: "Salon Owner",
    avatar: "https://randomuser.me/api/portraits/men/45.jpg",
  },
  {
    quote: "The platform made it incredibly easy to find temporary workspace when I relocated to a new city. I could maintain my business without missing a beat.",
    author: "Sophia Rodriguez",
    role: "Master Colorist",
    avatar: "https://randomuser.me/api/portraits/women/68.jpg",
  },
  {
    quote: "I appreciate how thoroughly the stylists are vetted. Everyone who has rented my space through Beauty Connect has been professional and respectful.",
    author: "David Wilson",
    role: "Boutique Salon Owner",
    avatar: "https://randomuser.me/api/portraits/men/22.jpg",
  },
];

const Testimonials = () => {
  const [ref, isInView] = useInView({ threshold: 0.1 });
  const trackRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  // Subtle auto-scroll effect
  useEffect(() => {
    const trackElement = trackRef.current;
    if (!trackElement || isMobile) return;

    let animationId: number;
    let startTime: number;
    let progress = 0;
    const duration = 40000; // 40 seconds for one complete loop

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      progress = (elapsed % duration) / duration;
      
      // Calculate position, creating a smooth looping effect
      const position = progress * trackElement.scrollWidth / 2;
      trackElement.style.transform = `translateX(-${position}px)`;
      
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    // Pause animation on hover
    const handleMouseEnter = () => {
      cancelAnimationFrame(animationId);
    };

    const handleMouseLeave = () => {
      startTime = 0;
      animationId = requestAnimationFrame(animate);
    };

    trackElement.addEventListener('mouseenter', handleMouseEnter);
    trackElement.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      cancelAnimationFrame(animationId);
      if (trackElement) {
        trackElement.removeEventListener('mouseenter', handleMouseEnter);
        trackElement.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [isMobile]);

  return (
    <section id="testimonials" className="py-16 sm:py-20 md:py-24 px-4 sm:px-6 bg-secondary/50" ref={ref}>
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold mb-4 md:mb-5">
            What Our Users Say
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Success stories from hairdressers and salon owners across the country
          </p>
        </div>

        {isMobile ? (
          // Mobile layout: stacked cards
          <div className="space-y-5">
            {testimonials.slice(0, 3).map((testimonial, index) => (
              <div
                key={index}
                className={`glass-card rounded-xl p-6 transition-all duration-500 transform ${
                  isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <p className="text-base mb-6 italic">"{testimonial.quote}"</p>
                <div className="flex items-center">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.author}
                    className="w-12 h-12 rounded-full mr-4 object-cover shadow-md border-2 border-white/20"
                    loading="lazy"
                  />
                  <div>
                    <p className="font-medium">{testimonial.author}</p>
                    <p className="text-xs text-muted-foreground">
                      {testimonial.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Desktop layout: scrolling cards
          <div className="overflow-hidden relative">
            <div
              ref={trackRef}
              className="flex gap-6 animate-fade-in hover:pause"
              style={{ width: 'fit-content' }}
            >
              {/* First set of testimonials */}
              {testimonials.map((testimonial, index) => (
                <div
                  key={`first-${index}`}
                  className={`glass-card rounded-xl p-8 flex-shrink-0 w-[280px] sm:w-[320px] transition-all duration-500 transform ${
                    isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                  }`}
                  style={{ transitionDelay: `${index * 100}ms` }}
                >
                  <p className="text-base sm:text-lg mb-6 italic">"{testimonial.quote}"</p>
                  <div className="flex items-center">
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.author}
                      className="w-12 h-12 rounded-full mr-4 object-cover shadow-md border-2 border-white/20"
                      loading="lazy"
                    />
                    <div>
                      <p className="font-medium">{testimonial.author}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Duplicate set for seamless looping */}
              {testimonials.map((testimonial, index) => (
                <div
                  key={`second-${index}`}
                  className="glass-card rounded-xl p-8 flex-shrink-0 w-[280px] sm:w-[320px]"
                >
                  <p className="text-base sm:text-lg mb-6 italic">"{testimonial.quote}"</p>
                  <div className="flex items-center">
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.author}
                      className="w-12 h-12 rounded-full mr-4 object-cover shadow-md border-2 border-white/20"
                      loading="lazy"
                    />
                    <div>
                      <p className="font-medium">{testimonial.author}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Gradient fades on sides */}
            <div className="absolute inset-y-0 left-0 w-16 sm:w-24 bg-gradient-to-r from-secondary/50 to-transparent z-10"></div>
            <div className="absolute inset-y-0 right-0 w-16 sm:w-24 bg-gradient-to-l from-secondary/50 to-transparent z-10"></div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Testimonials;
