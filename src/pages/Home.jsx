import Hero from '../components/home/Hero'
import CategoryShowcase from '../components/home/CategoryShowcase'
import ProductShowcase from '../components/home/ProductShowcase'
import CatalogComingSoon from '../components/home/CatalogComingSoon'
import FeaturedCollection from '../components/home/FeaturedCollection'
import BrandStory from '../components/home/BrandStory'
import Newsletter from '../components/home/Newsletter'
import { useCatalog } from '../hooks/useCatalog'
import { useSeo } from '../hooks/useSeo'
import { byFeatured, byNewest } from '../lib/merchandising'
import { homeLd } from '../lib/seo'
import HomeFaq from '../components/home/HomeFaq'

export default function Home() {
  const catalog = useCatalog()
  useSeo({ path: '/', jsonLd: homeLd() })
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
          id="featured"
          title="Featured"
          description="Hand-picked titles we think you’ll love."
          catalog={catalog}
          select={byFeatured}
          limit={10}
          layout="rail"
          action={{ label: 'See all featured', to: '/shop?view=featured' }}
        />
      )}
      <BrandStory />
      <HomeFaq />
      <Newsletter />
    </>
  )
}
