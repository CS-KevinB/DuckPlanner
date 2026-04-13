const features = [
  {
    title: 'Your whole trip in sight',
    description:
      'Add hotels, flights, activities, rideshares, and rental car pickups and see your entire journey laid out in one place.',
    image: '/events.png',
  },
  {
    title: 'See every detail in one place',
    description:
      'Every hotel, restaurant, activity, and pickup point gets pinned automatically. Get a real sense of where you are headed before you leave your home.',
    image: '/map.png',
  },
  {
    title: 'Collaborate with friends',
    description:
      'Add collaborators to any trip and build the itinerary together. Everyone stays on the same page, no group chats required.',
    image: '/collaborate.png',
  },
]

export function Features() {
  return (
    <section
      id="features"
      className="flex flex-col items-center justify-center w-full pt-24 mb-32 px-12"
    >
      <div className="flex flex-col gap-12 w-full justify-center">
        <div className="flex w-full flex-col sm:flex-row gap-4 items-center">
          <div className="rounded-md w-full h-full border">
            <video
              src="/"
              className="w-full h-full object-cover opacity-30 border rounded-md"
            />
            <p>Placeholder for final video</p>
          </div>
          <div className="flex w-full flex-col items-end text-right">
            <h2 className="text-xl font-bold text-(--blue)">FEATURES</h2>
            <p className="text-4xl text-(--gray) font-medium font-[instrument-serif]">
              Plan your trips with ease
            </p>
            <p className="leading-7 text-(--gray) pt-3 text-lg">
              Whether you're deep in the planning phase or standing at baggage
              claim, your trip is right there. Share details with your travel
              companions and walk into every destination knowing exactly what
              comes next.
            </p>
          </div>
        </div>
        <div className="flex flex-col w-full md:grid grid-cols-3 gap-8">
          {features.map(({ title, description, image }) => (
            <div
              key={title}
              className="flex border border-(--gray)/40 rounded-md p-4 ring-2 ring-(--gray)/20 flex-col items-center justify-center gap-2 w-full"
            >
              <div className="flex flex-col items-center justify-center gap-2 w-full">
                <img
                  src={image}
                  alt={title}
                  className="rounded-md p-0 w-48 h-48"
                />
                <h3 className="text-2xl font-bold text-(--blue)">{title}</h3>
                <p className="text-xl text-(--gray) font-medium font-[instrument-serif]">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
