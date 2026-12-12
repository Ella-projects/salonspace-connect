const steps = [
  {
    number: '01',
    title: 'Create your profile',
    description: 'Sign up as a salon owner or a hairdresser',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1760&q=80',
  },
  {
    number: '02',
    title: 'List or search',
    description: 'Salon owners list their chairs and day rate. Hairdressers search by name, city or address.',
    image: 'https://images.unsplash.com/photo-1470259078422-826894b933aa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1738&q=80',
  },
  {
    number: '03',
    title: 'Book and message',
    description: 'Pick your dates, pay online and message each other about the details.',
    image: 'https://images.unsplash.com/photo-1595867818082-083862f3d630?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1742&q=80',
  },
];

const HowItWorks = () => (
  <section id="how-it-works" className="px-4 sm:px-6 py-16 md:py-24">
    <div className="container mx-auto max-w-6xl">
      <h2 className="text-3xl font-display font-medium text-center mb-12">How Beauty Connect works</h2>
      <div className="space-y-12 md:space-y-16">
        {steps.map((step, index) => (
          <div
            key={step.number}
            className={`flex flex-col items-center gap-8 md:gap-12 ${
              index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
            }`}
          >
            <div className="w-full lg:w-1/2 text-center lg:text-left">
              <p className="text-sm text-muted-foreground tabular-nums mb-2">Step {index + 1}</p>
              <h3 className="text-2xl font-medium mb-2">{step.title}</h3>
              <p className="text-muted-foreground max-w-md mx-auto lg:mx-0">{step.description}</p>
            </div>
            <div className="w-full lg:w-1/2 aspect-video overflow-hidden rounded-2xl border">
              <img src={step.image} alt="" className="h-full w-full object-cover" loading="lazy" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorks;
