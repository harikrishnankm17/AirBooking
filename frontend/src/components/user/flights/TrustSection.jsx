import { ShieldCheck, Globe2, Headphones } from 'lucide-react'

const features = [
  {
    icon: ShieldCheck,
    title: 'Secure booking',
    description: 'Your booking details stay protected',
  },
  {
    icon: Globe2,
    title: 'Explore destinations',
    description: 'Discover flights to new places',
  },
  {
    icon: Headphones,
    title: 'Simple experience',
    description: 'A smooth booking journey',
  },
]

export default function TrustSection() {
  return (
    <section className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-3 lg:px-8">
        {features.map(({ icon: Icon, title, description }) => (
          <div key={title} className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Icon size={24} />
            </div>

            <div>
              <h3 className="font-bold text-slate-800">
                {title}
              </h3>

              <p className="text-sm text-slate-500">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
