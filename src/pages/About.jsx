import { FiTarget, FiEye, FiUsers } from 'react-icons/fi';

const team = [
  { name: 'In SokUdom', role: 'Founder & CEO', initial: 'D' },
  { name: 'Cristiano Ronaldo', role: 'Head of Product', initial: 'R' },
  { name: 'Lionel Messi', role: 'Customer Experience', initial: 'M' },
];

export default function About() {
  return (
    <div>
      {/* Our Story */}
      <section className="section-container py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">Our Story</h1>
          <p className="mt-5 text-gray-600 dark:text-gray-400">
            TechNest started with a simple frustration: shopping for gadgets online felt
            cluttered, slow, and full of guesswork. We set out to build something different —
            a store where every product is genuinely worth owning, every listing tells you
            what you actually need to know, and checkout doesn't get in your way.
          </p>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            What began as a small university project has grown into a curated storefront for
            people who care about the tech they bring into their lives. We hand-pick every
            brand we carry, and we're just getting started.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-gray-50 py-16 dark:bg-gray-900/40">
        <div className="section-container grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="card p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
              <FiTarget size={22} />
            </div>
            <h2 className="mt-4 text-xl font-bold">Our Mission</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              To make discovering and owning great technology simple, honest, and enjoyable —
              for everyone, not just tech enthusiasts.
            </p>
          </div>

          <div className="card p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
              <FiEye size={22} />
            </div>
            <h2 className="mt-4 text-xl font-bold">Our Vision</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              A future where TechNest is the first place people think of when they want a
              gadget they can trust, backed by service that treats them like a person, not
              a transaction.
            </p>
          </div>
        </div>
      </section>

      {/* Our Team */}
      <section className="section-container py-16">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
            <FiUsers size={22} />
          </div>
          <h2 className="mt-4 text-2xl font-bold sm:text-3xl">Meet the Team</h2>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            The people behind TechNest.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {team.map((member) => (
            <div key={member.name} className="card p-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-xl font-bold text-primary-600 dark:bg-primary-950 dark:text-primary-400">
                {member.initial}
              </div>
              <h3 className="mt-4 font-semibold text-gray-900 dark:text-gray-100">
                {member.name}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{member.role}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}