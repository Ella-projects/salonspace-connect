import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import ChairMarks from '@/components/salon-owner/ChairMarks';

// Illustrative only, and labelled as an example on the page
const exampleDays = [
  { day: 'Mon 8 Mar', taken: 1 },
  { day: 'Tue 9 Mar', taken: 3 },
  { day: 'Wed 10 Mar', taken: 4 },
  { day: 'Thu 11 Mar', taken: 0 },
];

const Hero = () => (
  <section className="px-4 sm:px-6 pt-32 pb-16 md:pt-40 md:pb-24">
    <div className="container max-w-6xl grid items-center gap-12 lg:grid-cols-2">
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-display font-medium leading-tight text-balance mb-4">
          Rent a salon chair by the day
        </h1>
        <p className="text-lg text-muted-foreground max-w-md mx-auto mb-8">
          Hairdressers book space in other people's salons. Salon owners fill their empty chairs.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Button size="lg" className="bg-accent hover:bg-accent/90" asChild>
            <Link to="/search">Find a space</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/list-salon">List your salon</Link>
          </Button>
        </div>
      </div>

      <figure className="rounded-2xl border bg-card">
        <figcaption className="flex items-baseline justify-between gap-4 border-b p-5">
          <span className="font-medium">A four-chair salon</span>
          <span className="text-sm text-muted-foreground">Example</span>
        </figcaption>
        <ul className="divide-y">
          {exampleDays.map(({ day, taken }) => (
            <li key={day} className="grid grid-cols-[1fr_auto_5rem] items-center gap-4 px-5 py-4">
              <span className="tabular-nums">{day}</span>
              <ChairMarks taken={taken} total={4} />
              <span className="text-right text-sm text-muted-foreground">
                {taken === 4 ? 'Full' : `${4 - taken} free`}
              </span>
            </li>
          ))}
        </ul>
        <p className="border-t p-5 text-sm text-muted-foreground tabular-nums">
          £45.00 a day, plus a 10% service fee
        </p>
      </figure>
    </div>
  </section>
);

export default Hero;
