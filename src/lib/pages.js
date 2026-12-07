/**
 * Brand, contact and policy copy for /pages/:slug.
 *
 * sections: [heading, body]. body is a paragraph string, or an array whose items are
 * paragraph strings or string arrays (rendered as a bulleted list).
 */
import { FREE_SHIPPING_THRESHOLD, formatPrice } from './format'

export const BUSINESS = {
  name: 'Ivana’s Store',
  legalName: 'Ivana’s Store by Ivana',
  email: 'ivana@ivanas.store',
  address: 'Sadar Bazar, Roshan Pura, Gurugram, Haryana 122001, India',
  website: 'www.ivanas.store',
}

const UPDATED = '7 December 2026'
const FREE = formatPrice(FREE_SHIPPING_THRESHOLD)
const MAIL = BUSINESS.email

export const PAGES = {
  about: {
    eyebrow: 'The House',
    title: 'Our Story',
    intro: 'Ivana’s Store was founded on a simple idea: that beautiful clothing should be part of everyday life, not saved for someday.',
    sections: [
      ['What we sell', 'Dresses, tops, co-ord sets and ethnic wear, all in one place. We choose every piece for comfort, quality and how good it makes you feel.'],
      ['Our style', 'Modern and feminine, but never fussy. Clothes that are easy to move in, fabrics that feel nice, and small details you notice the second time you look.'],
      ['Be updated with trends', 'Fashion moves quickly. We keep our collection fresh so you can discover what’s new without ever losing sight of what suits you.'],
    ],
  },

  contact: {
    eyebrow: 'Customer Care',
    title: 'Contact Us',
    intro: 'Questions about an order, a size or a return? Write to us and we’ll help.',
    details: [
      ['Business name', BUSINESS.legalName],
      ['Email', MAIL, `mailto:${MAIL}`],
      ['Address', BUSINESS.address],
      ['Website', BUSINESS.website, 'https://www.ivanas.store'],
    ],
    sections: [
      ['Order help', [
        'Please include your order number in your email so we can find your order quickly. You can see every order, its status and its delivery address in My Account.',
        'We reply to emails on business days (Monday to Saturday), usually within 24–48 hours.',
      ]],
      ['Returns and refunds', 'To start a return or cancel an order, email us with your order number. Our Refund & Cancellation Policy sets out how returns and refunds work.'],
      ['Sizing advice', 'Each product page lists the sizes available for that piece, with garment measurements where the maker provides them. If you’re between sizes, write to us and we’ll help you choose.'],
    ],
  },

  privacy: {
    eyebrow: 'Legal',
    title: 'Privacy Policy',
    updated: UPDATED,
    intro: `This policy explains what personal information ${BUSINESS.name} collects when you use ${BUSINESS.website}, how we use it and the choices you have.`,
    sections: [
      ['Who we are', `${BUSINESS.website} is run by ${BUSINESS.legalName}, ${BUSINESS.address}. In this policy, “we”, “us” and “our” mean ${BUSINESS.name}.`],
      ['Information we collect', [
        'We collect only what we need to run your account and deliver your orders:',
        [
          'Account details: your email address, and your name and mobile number if you give them.',
          'Order details: your name, mobile number, delivery address, the items you buy and the amounts you pay.',
          'Newsletter: your email address, if you subscribe.',
          'Messages: anything you send us when you contact customer care.',
          'Technical data: basic information your browser sends, such as device type and IP address, which our hosting provider uses to serve the site securely.',
        ],
      ]],
      ['Payments', 'Payments are processed by Cashfree Payments. You enter your card, UPI, net banking or wallet details on Cashfree’s secure page; we never see or store them. We receive only the payment status and a transaction reference for your order.'],
      ['How we use your information', [
        [
          'To create and manage your account and sign you in.',
          'To process, ship and deliver your orders, and to send order and delivery updates.',
          'To handle returns, refunds, cancellations and customer care requests.',
          'To send our newsletter, only if you subscribe.',
          'To prevent fraud, keep the site secure and meet our legal and tax obligations.',
        ],
      ]],
      ['Who we share it with', [
        'We do not sell or rent your personal information. We share it only as needed to run the store:',
        [
          'Courier and logistics partners, who receive your name, phone number and address to deliver your order.',
          'Cashfree Payments, to process your payment and any refund.',
          'Hosting and technology providers that run this website for us.',
          'Government or law enforcement authorities, when the law requires it.',
        ],
      ]],
      ['Cookies and browser storage', 'We use a cookie to keep you signed in. Your shopping bag, wishlist and saved delivery address are stored in your own browser so they are still there when you come back. You can clear these at any time in your browser settings.'],
      ['How long we keep it', 'We keep account and order information for as long as your account is active and for as long as we need it for tax, accounting and legal purposes. Newsletter emails are kept until you unsubscribe.'],
      ['Your choices', `You can view your orders in My Account, unsubscribe from the newsletter at any time, and ask us to correct or delete your personal information by emailing ${MAIL}. Some order records must be kept for legal reasons even after an account is closed.`],
      ['Security', 'We use HTTPS across the site and limit access to personal information to the people who need it to run the store. No system is completely secure, but we take reasonable care to protect your information.'],
      ['Grievance officer', `If you have a concern about your personal information, contact our grievance officer: Ivana, ${BUSINESS.legalName}, ${BUSINESS.address}. Email: ${MAIL}. We will acknowledge your complaint within 48 hours and resolve it within 30 days.`],
      ['Changes to this policy', 'We may update this policy from time to time. The date at the top of this page shows when it was last changed.'],
    ],
  },

  terms: {
    eyebrow: 'Legal',
    title: 'Terms & Conditions',
    updated: UPDATED,
    intro: `These terms apply to your use of ${BUSINESS.website} and to every order you place with us. By using the site or placing an order, you agree to them.`,
    sections: [
      ['About us', `${BUSINESS.website} is owned and run by ${BUSINESS.legalName}, ${BUSINESS.address}. You can reach us at ${MAIL}.`],
      ['Using the site', [
        'You must be at least 18 years old, or use the site with the involvement of a parent or guardian, to place an order.',
        'You agree to give accurate details, to keep your account secure, and not to misuse the site, for example by trying to disrupt it, access it without permission or place fraudulent orders.',
      ]],
      ['Products and pricing', [
        'We try to show products, colours and sizes as accurately as possible. Colours can look slightly different depending on your screen, and handcrafted or printed pieces can vary a little from the photographs.',
        'All prices are in Indian Rupees (INR) and include applicable taxes unless stated otherwise. Shipping charges, if any, are shown at checkout before you pay. Prices and availability can change without notice.',
      ]],
      ['Orders and payment', [
        'Your order is confirmed only after your payment has been successfully received through Cashfree Payments. We accept prepaid orders only; cash on delivery is not available.',
        'We may refuse or cancel an order if an item is out of stock, if a price or product description was clearly wrong, or if we suspect fraud. If we cancel an order you have paid for, we refund the full amount to your original payment method.',
      ]],
      ['Coupons', 'Coupon codes are subject to their own conditions, such as a minimum order value or an expiry date. Only one coupon can be used per order, and coupons have no cash value.'],
      ['Shipping, returns and refunds', 'Delivery is covered by our Shipping Policy. Cancellations, returns and refunds are covered by our Refund & Cancellation Policy. Both form part of these terms.'],
      ['Intellectual property', `All content on this site, including photographs, text, logos and design, belongs to ${BUSINESS.name} or its licensors. You may not copy or reuse it without our written permission.`],
      ['Limitation of liability', 'To the extent the law allows, our liability for any order is limited to the amount you paid for it. We are not responsible for delays or failures caused by events beyond our reasonable control, such as courier disruptions, natural events or network outages.'],
      ['Governing law', 'These terms are governed by the laws of India. Any dispute is subject to the exclusive jurisdiction of the courts at Gurugram, Haryana.'],
      ['Changes to these terms', 'We may update these terms from time to time. The version on this page at the time you place an order applies to that order.'],
    ],
  },

  'refund-policy': {
    eyebrow: 'Customer Care',
    title: 'Refund & Cancellation Policy',
    updated: UPDATED,
    intro: 'Changed your mind, or something isn’t right? Here’s how cancellations, returns and refunds work.',
    sections: [
      ['Cancelling an order', [
        `You can cancel an order free of charge any time before it ships. Email ${MAIL} with your order number and we will confirm the cancellation.`,
        'For a cancelled prepaid order, the full amount is refunded to your original payment method within 5–7 business days.',
        'Once an order has shipped it can no longer be cancelled, but you can return it after delivery as described below.',
      ]],
      ['Returns', [
        'You can return items within 7 days of delivery, as long as:',
        [
          'they are unworn, unwashed and unaltered;',
          'all original tags are attached; and',
          'they are in their original packaging.',
        ],
        'Items bought on sale, and innerwear and accessories, can be returned only if they arrive damaged, defective or wrong.',
      ]],
      ['How to return', [
        [
          `Email ${MAIL} within 7 days of delivery with your order number, the items you want to return and the reason.`,
          'We will confirm the return and arrange a pickup, or share the return address if pickup isn’t available at your pincode.',
          'Pack the items securely with their tags and original packaging.',
          'Once the return reaches us, we check it, usually within 2 business days, and email you to let you know whether it has been approved.',
        ],
      ]],
      ['Refunds', [
        'Approved refunds go back to your original payment method (card, UPI, net banking or wallet) within 5–7 business days of approval. Your bank may take a few extra days to show the credit.',
        'Shipping charges paid on the original order are not refunded, unless the item was damaged, defective or wrong.',
        'If a coupon was used, the refund is the amount you actually paid for the item.',
      ]],
      ['Damaged, defective or wrong items', `If your order arrives damaged or defective, or you received the wrong item, email ${MAIL} within 48 hours of delivery with your order number and photos of the item and packaging. We will arrange a free replacement or a full refund, including shipping charges.`],
      ['Exchanges', 'Need a different size? Return the item as described above and place a new order for the size you want. This way you get the new size as soon as possible, while stock lasts.'],
      ['Returns we can’t accept', 'Items that are worn, washed, altered, missing their tags, or sent back after the 7-day window can’t be accepted and will be sent back to you.'],
    ],
  },

  'shipping-policy': {
    eyebrow: 'Customer Care',
    title: 'Shipping Policy',
    updated: UPDATED,
    intro: `We deliver across India. Orders above ${FREE} ship free.`,
    sections: [
      ['Where we deliver', 'We ship to most serviceable pincodes across India through trusted courier partners. We do not ship outside India at the moment.'],
      ['Shipping charges', `Shipping is free on orders above ${FREE}. For smaller orders, any shipping charge is shown at checkout before you pay.`],
      ['Dispatch and delivery times', [
        [
          'Orders are packed and dispatched within 2–4 business days of payment.',
          'After dispatch, delivery usually takes 7–10 business days, depending on your location.',
          'Business days are Monday to Saturday, excluding public holidays.',
        ],
        'These timelines are estimates. Sale periods, festivals, weather or courier disruptions can occasionally cause delays.',
      ]],
      ['Payment', 'We accept prepaid orders only, through Cashfree Payments (cards, UPI, net banking and wallets). Cash on delivery is not available.'],
      ['Tracking your order', 'Once your order ships, you can follow its progress from Ordered to Shipped, Out for delivery and Delivered in My Account.'],
      ['Delivery address', 'Please check your address, pincode and mobile number carefully at checkout. We are not responsible for delays or failed deliveries caused by an incorrect or incomplete address. If a parcel is returned to us undelivered, we will contact you to arrange delivery again.'],
      ['Damaged parcels', `If your parcel looks damaged or tampered with when it arrives, please refuse it or take photos before opening, and email ${MAIL} within 48 hours of delivery. Our Refund & Cancellation Policy explains what happens next.`],
    ],
  },
}

/** Old slugs that now live elsewhere. */
export const PAGE_REDIRECTS = {
  'shipping-returns': 'shipping-policy',
  shipping: 'shipping-policy',
  refund: 'refund-policy',
  returns: 'refund-policy',
}
