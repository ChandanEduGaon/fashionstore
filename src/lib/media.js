/**
 * Editorial (non-product) photography for brand storytelling.
 * Product imagery always comes from the Product API.
 */
const unsplash = (id, w = 1400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`

export const editorialImage = (id) => ({
  src: unsplash(id, 1400),
  srcSet: [640, 960, 1400, 2000].map((w) => `${unsplash(id, w)} ${w}w`).join(', '),
})

export const MEDIA = {
  hero: '1571513722275-4b41940f54b8',
  featured: '1617019114583-affb34d1b3cd',
  story: '1558769132-cb1aea458c5e',
  dresses: '1595777457583-95e059d581b8',
  tops: '1564257631407-4deb1f99d992',
  coords: '1515372039744-b8f02a3ae446',
  ethnic: '1583391733956-3750e0ff4e8b',
  western: '1475180098004-ca77a66827be',
}
