import Hero from '../components/home/Hero'
import CategoryShowcase from '../components/home/CategoryShowcase'
import ProductShowcase from '../components/home/ProductShowcase'
import CatalogComingSoon from '../components/home/CatalogComingSoon'
import FeaturedCollection from '../components/home/FeaturedCollection'
import BrandStory from '../components/home/BrandStory'
import Newsletter from '../components/home/Newsletter'
import { useCatalog } from '../hooks/useCatalog'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { byNewest, byPopularity } from '../lib/merchandising'

export default function Home() {
  const catalog = useCatalog()
  useDocumentTitle(null)
  const isEmpty = !catalog.loading && !catalog.error && catalog.data?.items.length === 0

  return (
    <>
      <Hero />
      <CategoryShowcase />
      {isEmpty ? (
        <CatalogComingSoon />
      ) : (
        <ProductShowcase
          id="new-arrivals"
          eyebrow="Just in"
          title="New Arrivals"
          description="The latest additions to the edit — fresh silhouettes, considered details."
          catalog={catalog}
          select={byNewest}
          limit={8}
          action={{ label: 'Shop all new arrivals', to: '/shop?view=new' }}
        />
      )}
      <FeaturedCollection />
      {!isEmpty && (
        <ProductShowcase
          id="best-sellers"
          eyebrow="Most loved"
          title="Best Sellers"
          description="The pieces our customers return to, ranked by reviews and ratings."
          catalog={catalog}
          select={byPopularity}
          limit={10}
          layout="rail"
          action={{ label: 'Shop best sellers', to: '/shop?view=best' }}
        />
      )}
      <BrandStory />
      <Newsletter />
    </>
  )
}
