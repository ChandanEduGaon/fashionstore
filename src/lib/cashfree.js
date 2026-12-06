/** Loads Cashfree's official JS SDK on demand and opens hosted checkout. */
const SDK_URL = 'https://sdk.cashfree.com/js/v3/cashfree.js'
let loading = null

function loadSdk() {
  if (window.Cashfree) return Promise.resolve(window.Cashfree)
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = SDK_URL
      s.async = true
      s.onload = () => (window.Cashfree ? resolve(window.Cashfree) : reject(new Error('Payment SDK unavailable')))
      s.onerror = () => {
        loading = null
        reject(new Error('Couldn’t load the payment page. Please check your connection.'))
      }
      document.head.appendChild(s)
    })
  }
  return loading
}

export async function openCheckout({ paymentSessionId, mode }) {
  const Cashfree = await loadSdk()
  const cashfree = Cashfree({ mode: mode === 'production' ? 'production' : 'sandbox' })
  return cashfree.checkout({ paymentSessionId, redirectTarget: '_self' })
}
