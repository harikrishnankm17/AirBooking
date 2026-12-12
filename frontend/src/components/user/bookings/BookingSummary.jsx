import {
  ShieldCheck,
  CreditCard,
  LoaderCircle,
} from 'lucide-react'

export default function BookingSummary({
  price,
  seats,
  totalPrice,
  bookingLoading,
  isUnavailable,
  onBook,
}) {
  return (
    <aside className="lg:sticky lg:top-24">
      <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-xl font-bold text-slate-900">
          Booking summary
        </h2>

        <div className="mt-6 space-y-4">
          <div className="flex justify-between gap-3 text-sm">
            <span className="text-slate-500">
              Price per seat
            </span>

            <span className="font-semibold text-slate-800">
              ₹{price.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-sm">
            <span className="text-slate-500">
              Passengers
            </span>

            <span className="font-semibold text-slate-800">
              {seats}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-sm">
            <span className="text-slate-500">
              Subtotal
            </span>

            <span className="font-semibold text-slate-800">
              ₹{totalPrice.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="border-t border-dashed border-slate-200 pt-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-slate-700">
                Total amount
              </span>

              <span className="text-2xl font-bold text-slate-900">
                ₹{totalPrice.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onBook}
          disabled={bookingLoading || isUnavailable}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
        >
          {bookingLoading ? (
            <>
              <LoaderCircle className="animate-spin" size={19} />
              Processing...
            </>
          ) : (
            <>
              <CreditCard size={19} />
              Confirm & book
            </>
          )}
        </button>

        {isUnavailable && (
          <p className="mt-3 text-center text-sm text-red-600">
            This flight is currently unavailable.
          </p>
        )}

        <div className="mt-5 flex items-start gap-3 rounded-xl bg-blue-50 p-4">
          <ShieldCheck
            className="mt-0.5 shrink-0 text-blue-600"
            size={20}
          />

          <p className="text-xs leading-relaxed text-blue-800">
            Your booking is processed securely. Payment is simulated
            for this assignment.
          </p>
        </div>
      </div>
    </aside>
  )
}
