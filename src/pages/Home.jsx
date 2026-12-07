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
          title="New Releases"
          description="The newest ebooks, guides and templates in the store."
          catalog={catalog}
          select={byNewest}
          limit={8}
          action={{ label: 'See all new releases', to: '/shop?view=new' }}
        />
      )}
      <FeaturedCollection />
      {!isEmpty && (
        <ProductShowcase
          id="best-sellers"
          eyebrow="Most loved"
          title="Best Sellers"
          description="Our readers’ favourites, based on reviews and ratings."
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
