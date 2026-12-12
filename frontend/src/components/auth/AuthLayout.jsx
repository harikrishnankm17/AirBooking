import { Link } from 'react-router-dom'
import { Plane } from 'lucide-react'

export default function AuthLayout({
  image,
  eyebrow,
  heading,
  description,
  children,
  footer,
}) {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      {/* Promotional panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#102A43] p-12 text-white lg:flex">
        <div className="absolute inset-0 opacity-20">
          <img
            src={image}
            alt="Airplane above the clouds"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="absolute inset-0 bg-linear-to-br from-[#102A43]/95 via-[#102A43]/70 to-[#1565C0]/60" />

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="rounded-xl bg-white/15 p-3">
            <Plane size={25} />
          </div>
          <span className="text-2xl font-bold tracking-wide">
            AirBooking
          </span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.25em] text-sky-300">
            {eyebrow}
          </p>

          <h1 className="mb-6 text-5xl font-bold leading-tight">
            {heading}
          </h1>

          <p className="text-lg leading-relaxed text-slate-200">
            {description}
          </p>
        </div>

        <p className="relative z-10 text-sm text-slate-300">
          © 2026 AirBooking. All rights reserved.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-10 flex items-center gap-2 text-[#102A43] lg:hidden"
          >
            <Plane size={25} />
            <span className="text-xl font-bold">AirBooking</span>
          </Link>

          {children}

          {footer}
        </div>
      </div>
    </div>
  )
}
