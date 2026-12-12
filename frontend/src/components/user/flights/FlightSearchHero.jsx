import { Globe2 } from 'lucide-react'

export default function FlightSearchHero() {
  return (
    <section className="relative overflow-hidden bg-[#102A43] text-white">
      <div className="absolute inset-0 opacity-20">
        <img
          src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1800"
          alt="Airplane flying through clouds"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="absolute inset-0 bg-linear-to-r from-[#102A43] via-[#102A43]/90 to-[#102A43]/50" />

      <div className="relative mx-auto max-w-7xl px-5 pb-36 pt-20 lg:px-8 lg:pb-40 lg:pt-28">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-sky-200">
            <Globe2 size={16} />
            Your journey begins with us
          </div>

          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
            Discover your next
            <span className="block text-sky-300">
              great adventure.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Find the right flight, explore new destinations and
            make every journey unforgettable.
          </p>
        </div>
      </div>
    </section>
  )
}
