import { formatPrice, FREE_SHIPPING_THRESHOLD } from '../../lib/format'

export default function AnnouncementBar() {
  return (
    <div className="bg-espresso text-ivory">
      <p className="container-luxe label flex min-h-9 items-center justify-center py-2 text-center text-[0.625rem] sm:text-[0.6875rem]">
        <span className="sm:hidden">Free shipping above {formatPrice(FREE_SHIPPING_THRESHOLD)}</span>
        <span className="hidden sm:inline">Complimentary shipping on orders above {formatPrice(FREE_SHIPPING_THRESHOLD)}</span>
        <span className="mx-3 hidden h-3 w-px bg-champagne sm:inline-block" aria-hidden />
        <span className="hidden text-champagne sm:inline">Easy returns</span>
      </p>
    </div>
  )
}
