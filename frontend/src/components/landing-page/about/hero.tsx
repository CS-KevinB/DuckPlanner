export function AboutHero() {
  return (
    <section
      id="hero"
      className="h-[80vh] flex flex-row min-h-[80vh] justify-center items-stretch"
    >
      <div className="mx-12 flex-1 flex flex-col items-center text-center justify-center">
        <h1 className="font-bold text-xl text-(--blue)">
          BUILT FOR COLLABORATION
        </h1>
        <span className="text-4xl md:text-5xl text-(--gray) font-medium font-[instrument-serif]">
          Meet the team
        </span>
        <p className="leading-7 mt-2 w-[60%] text-lg text-(--gray)">
          We're a small group of travelers and builders who got tired of
          managing trips across a dozen apps. So we built something better.
        </p>
      </div>
    </section>
  )
}
