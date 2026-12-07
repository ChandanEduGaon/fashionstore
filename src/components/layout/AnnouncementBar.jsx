export default function AnnouncementBar() {
  return (
    <div className="bg-espresso text-ivory">
      <p className="container-luxe label flex min-h-9 items-center justify-center py-2 text-center text-[0.625rem] sm:text-[0.6875rem]">
        <span className="sm:hidden">Instant download after payment</span>
        <span className="hidden sm:inline">Instant download after payment · Yours to keep in My Account</span>
        <span className="mx-3 hidden h-3 w-px bg-champagne sm:inline-block" aria-hidden />
        <span className="hidden text-champagne sm:inline">Secure payments</span>
      </p>
    </div>
  )
}
