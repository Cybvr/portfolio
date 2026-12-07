import { PageHero } from '@/components/PageHero'

const EXPERIENCE = [
  { company: 'BBDO West Africa', role: 'Chief Product Architect', years: '2026' },
  { company: 'Umba', role: 'Head of Design', years: '2022–23' },
  { company: 'Working Group', role: 'Product Designer', years: '2022–23' },
  { company: 'Fennel Markets', role: 'Product Designer', years: '2022' },
  { company: 'User XD', role: 'Product Designer', years: '2021–22' },
  { company: 'YellowBrickRoad', role: 'Senior Art Director', years: '2014–20' },
]

export default function AboutPage() {
  return (
    <div className="bg-background text-foreground">
      <PageHero src="/images/heroes/about.jpg" />
      <article className="mx-auto max-w-3xl px-4 pt-8 pb-12 sm:px-8 md:px-12 md:pt-12 md:pb-20">
        <h1 className="text-3xl leading-tight sm:text-4xl">About</h1>
        <div className="mt-8 space-y-6 text-lg leading-8">
          <p>
            I'm Jide Pinheiro, a Nigerian entrepreneur and investor, and the CEO and founder of{' '}
            <a
              href="https://visualcns.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-border underline-offset-4 transition-colors hover:text-primary"
            >
              VisualCNS
            </a>, a SaaS consulting company. I previously served as Chief Creative Director at BBDO West Africa and
            Umba Microfinance Bank, and I work as a product consultant at Toptal. My work is about growing businesses
            through product management, technology and communications.
          </p>
          <p>
            I start with the business itself: what it sells, who it serves, and where it can win. From there I carry
            the decisions into the product, the story and the systems around them, so the offer, the experience and
            the message point in the same direction.
          </p>
          <p>
            Product management keeps the work grounded in what customers actually need. Technology decides what can
            be built and how it reaches them. Communications makes the value legible to the market. When those three
            move together, growth stops being a series of one-off wins and becomes a repeatable system.
          </p>
          <p>
            My work spans product strategy and roadmaps, positioning and messaging, website direction, and front-end
            execution. I focus on teams that need sharper decisions, a clearer market presence, and products people
            actually use.
          </p>
        </div>

        <section className="mt-14">
          <h2 className="text-3xl leading-tight sm:text-4xl">Work</h2>
          <ul className="mt-8 space-y-4">
            {EXPERIENCE.map((job) => (
              <li key={`${job.company}-${job.years}`} className="flex items-baseline justify-between gap-4">
                <p className="min-w-0 text-lg leading-7">
                  <span className="font-semibold text-foreground">{job.company}</span>{' '}
                  <span className="text-foreground/70">{job.role}</span>
                </p>
                <span className="shrink-0 whitespace-nowrap text-lg text-foreground/70 tabular-nums">{job.years}</span>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  )
}
