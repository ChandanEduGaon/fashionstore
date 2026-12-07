/**
 * Editorial (non-product) photography for brand storytelling.
 * Product covers always come from the Product API.
 */
const unsplash = (id, w = 1400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`

export const editorialImage = (id) => ({
  src: unsplash(id, 1400),
  srcSet: [640, 960, 1400, 2000].map((w) => `${unsplash(id, w)} ${w}w`).join(', '),
})

export const MEDIA = {
  hero: '1481627834876-b7833e8f5570', // library shelves
  featured: '1499750310107-5fef28a66643', // laptop and notebook on a desk
  story: '1455390582262-044cdead277a', // writing in a notebook
  ebooks: '1512820790803-83ca734da794', // stack of books
  guides: '1434030216411-0b793f4b4173', // studying with notes
  templates: '1586281380349-632531db7ed4', // laptop workspace
  printables: '1517842645767-c639042777db', // open planner
  bundles: '1524995997946-a1c2e315a42f', // bookshelf
}
