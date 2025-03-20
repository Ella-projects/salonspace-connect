
import { useEffect, useState } from 'react';
import Button from './Button';
import { ArrowRight } from 'lucide-react';
import { useFadeIn } from '@/lib/animations';

const Hero = () => {
  const fadeIn = useFadeIn();
  const [loopIndex, setLoopIndex] = useState(0);
  const words = ['Chair', 'Room', 'Station', 'Space'];

  // Word animation loop effect
  useEffect(() => {
    const interval = setInterval(() => {
      setLoopIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden px-6">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-radial from-transparent via-background to-background opacity-80"></div>
      
      {/* Background image or pattern */}
      <div className="absolute inset-0 bg-grain opacity-40"></div>
      
      {/* Content */}
      <div className="container max-w-6xl relative z-10 pt-20" {...fadeIn}>
        <div className="flex flex-col items-center text-center">
          <div className="inline-block px-3 py-1 bg-accent/10 text-accent rounded-full text-xs font-semibold mb-6 animate-fade-in">
            Connecting Salon Professionals
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-7xl font-display font-bold leading-tight tracking-tight mb-6 max-w-4xl text-balance">
            Find Your Perfect Salon {' '}
            <span className="relative">
              <span className="absolute inset-0 flex">
                <span className="opacity-0 absolute animate-fade-in animate-duration-500" style={{animationFillMode: 'forwards', animationDelay: '0.2s'}}>
                  {words.map((word, index) => (
                    <span 
                      key={word} 
                      className={`absolute inset-0 transition-all duration-500 ease-in-out ${
                        index === loopIndex ? 'opacity-100 transform-none' : 'opacity-0 translate-y-2'
                      }`}
                    >
                      {word}
                    </span>
                  ))}
                </span>
              </span>
              <span className="invisible">{words[0]}</span>
            </span>
            {' '} in Minutes
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 animate-fade-in animate-delay-200">
            The premier platform connecting salon owners with available spaces to independent hairdressers looking for their next workspace
          </p>

          <div className="flex flex-col sm:flex-row gap-4 animate-fade-in animate-delay-300">
            <Button size="lg" className="min-w-[180px]">
              Find Space
            </Button>
            <Button size="lg" variant="secondary" className="min-w-[180px]">
              List Your Salon <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { number: '400+', label: 'Salons' },
              { number: '2,000+', label: 'Stylists' },
              { number: '25+', label: 'Cities' },
              { number: '98%', label: 'Satisfaction' },
            ].map((stat, index) => (
              <div key={index} className={`animate-fade-up`} style={{animationDelay: `${500 + index * 100}ms`}}>
                <p className="text-3xl md:text-4xl font-display font-bold">{stat.number}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
