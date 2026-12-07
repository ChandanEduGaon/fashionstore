import ProductGrid from '../components/product/ProductGrid'
import { EmptyState } from '../components/ui/States'
import { useStore } from '../context/StoreContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useLiveProducts } from '../hooks/useLiveProducts'

export default function Wishlist() {
  const { wishlist } = useStore()
  useDocumentTitle('Wishlist')
  // Saved snapshots don't carry images in the full shape; normalise for the card.
  const live = useLiveProducts(wishlist.map((p) => p.id))
  // Overlay live stock (and price) on the saved snapshot; a removed product shows as out of stock.
  const products = wishlist.map((p) => {
    const l = live[p.id]
    const base = { ...p, images: p.images || [] }
    if (l?.gone) return { ...base, inStock: false, stock: { status: 'out_of_stock', left: null } }
    if (!l) return base
    return { ...base, inStock: l.inStock, stock: l.stock, price: l.price ?? p.price, originalPrice: l.originalPrice }
  })

  return (
    <div className="container-luxe pt-12 pb-24 lg:pt-16">
      <header className="mb-12 text-center">
        <p className="label text-espresso/70">Saved for later</p>
        <h1 className="mt-4 font-serif text-5xl leading-none sm:text-6xl">Wishlist</h1>
        {wishlist.length > 0 && <p className="mt-4 text-xs text-espresso/70">{wishlist.length} {wishlist.length === 1 ? 'product' : 'products'}</p>}
      </header>
      {products.length === 0 ? (
        <EmptyState title="Nothing saved yet" message="Tap the heart on any product to keep it here for later." action={{ label: 'Discover new releases', to: '/shop?view=new' }} />
      ) : (
        <ProductGrid products={products} columns="grid-cols-2 md:grid-cols-3 lg:grid-cols-4" />
      )}
    </div>
  )
}
