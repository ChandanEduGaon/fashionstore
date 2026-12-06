import ProductCard from './ProductCard'

export default function ProductGrid({ products, columns = 'grid-cols-2 lg:grid-cols-4', priorityCount = 0 }) {
  return (
    <div className={`grid gap-x-4 gap-y-12 sm:gap-x-6 lg:gap-y-16 ${columns}`}>
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} index={i} priority={i < priorityCount} />
      ))}
    </div>
  )
}
