import { DEFAULT_HERO_IMAGE } from '@/lib/api/unsplash'

export function Splash() {
  const heroImage = DEFAULT_HERO_IMAGE

  return (
    <section
      id="hero"
      className="h-[95vh] flex flex-row min-h-[95vh] items-stretch mb-24"
    >
      <div className="mx-12 flex-1 flex flex-col text-left justify-center">
        <h1 className="font-bold text-xl text-(--blue)">
          PLAN TOGETHER. TRAVEL BETTER.
        </h1>
        <span className="text-4xl md:text-6xl text-(--gray) font-medium font-[instrument-serif]">
          Where your adventures take shape.
        </span>
      </div>
      <div className="hidden md:flex flex-1 self-stretch">
        <img
          src={heroImage}
          alt="Travel planning"
          className="w-full h-full object-cover opacity-30"
        />
      </div>
    </section>
  )
}
