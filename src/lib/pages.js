/**
 * Brand, contact and policy copy for /pages/:slug.
 *
 * sections: [heading, body]. body is a paragraph string, or an array whose items are
 * paragraph strings or string arrays (rendered as a bulleted list).
 */

export const BUSINESS = {
  name: 'Ivana’s Store',
  legalName: 'Ivana’s Store by Ivana',
  email: 'ivana@ivanas.store',
  address: 'Sadar Bazar, Roshan Pura, Gurugram, Haryana 122001, India',
  website: 'www.ivanas.store',
}

const UPDATED = '7 December 2026'
const MAIL = BUSINESS.email

export const PAGES = {
  about: {
    eyebrow: 'The House',
    title: 'Our Story',
    intro: 'Ivana’s Store was founded on a simple idea: useful knowledge should be easy to find, easy to afford and ready the moment you need it.',
    sections: [
      ['What we sell', 'Digital products only: ebooks, PDF guides, templates, planners, printables and bundles. Everything is delivered as a download, so there is nothing to ship and nothing to wait for.'],
      ['How we choose', 'Every product has to be practical. Clear writing, sensible layouts and files that work on the devices you already use.'],
      ['Always growing', 'We add new titles regularly. Join our newsletter to hear about new releases and offers first.'],
    ],
  },

  contact: {
    eyebrow: 'Customer Care',
    title: 'Contact Us',
    intro: 'Questions about an order, a download or a refund? Write to us and we’ll help.',
    details: [
      ['Business name', BUSINESS.legalName],
      ['Email', MAIL, `mailto:${MAIL}`],
      ['Address', BUSINESS.address],
      ['Website', BUSINESS.website, 'https://www.ivanas.store'],
    ],
    sections: [
      ['Order and download help', [
        'Please include your order number in your email so we can find your order quickly. You can see every order and download your files again from My Account.',
        'We reply to emails on business days (Monday to Saturday), usually within 24–48 hours.',
      ]],
      ['Download problems', 'If a file won’t download or open, email us with your order number and the device you’re using. We’ll send you a fresh link or a working file.'],
      ['Refunds', 'Our Refund & Cancellation Policy explains when a digital purchase can be refunded and how to ask for one.'],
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
        'We collect only what we need to run your account and deliver your purchases:',
        [
          'Account details: your email address, and your name and mobile number if you give them.',
          'Order details: your name, email address, mobile number, the products you buy, the amounts you pay and a record of your downloads.',
          'Newsletter: your email address, if you subscribe.',
          'Messages: anything you send us when you contact customer care.',
          'Technical data: basic information your browser sends, such as device type and IP address, which our hosting provider uses to serve the site and download links securely.',
        ],
      ]],
      ['Payments', 'Payments are processed by Cashfree Payments. You enter your card, UPI, net banking or wallet details on Cashfree’s secure page; we never see or store them. We receive only the payment status and a transaction reference for your order.'],
      ['How we use your information', [
        [
          'To create and manage your account and sign you in.',
          'To process your orders, give you access to your downloads and email you order updates.',
          'To handle refunds, cancellations and customer care requests.',
          'To send our newsletter, only if you subscribe.',
          'To prevent fraud and unauthorised sharing of files, keep the site secure and meet our legal and tax obligations.',
        ],
      ]],
      ['Who we share it with', [
        'We do not sell or rent your personal information. We share it only as needed to run the store:',
        [
          'Cashfree Payments, to process your payment and any refund.',
          'Email, hosting and file-storage providers that run this website and deliver your downloads.',
          'Government or law enforcement authorities, when the law requires it.',
        ],
      ]],
      ['Cookies and browser storage', 'We use a cookie to keep you signed in. Your shopping bag and wishlist are stored in your own browser so they are still there when you come back. You can clear these at any time in your browser settings.'],
      ['How long we keep it', 'We keep account and order information for as long as your account is active, so you can download your purchases again, and for as long as we need it for tax, accounting and legal purposes. Newsletter emails are kept until you unsubscribe.'],
      ['Your choices', `You can view your orders in My Account, unsubscribe from the newsletter at any time, and ask us to correct or delete your personal information by emailing ${MAIL}. Some order records must be kept for legal reasons even after an account is closed.`],
      ['Security', 'We use HTTPS across the site, deliver files through private download links, and limit access to personal information to the people who need it to run the store. No system is completely secure, but we take reasonable care to protect your information.'],
      ['Grievance officer', `If you have a concern about your personal information, contact our grievance officer: Ivana, ${BUSINESS.legalName}, ${BUSINESS.address}. Email: ${MAIL}. We will acknowledge your complaint within 48 hours and resolve it within 30 days.`],
      ['Changes to this policy', 'We may update this policy from time to time. The date at the top of this page shows when it was last changed.'],
    ],
  },

  terms: {
    eyebrow: 'Legal',
    title: 'Terms & Conditions',
    updated: UPDATED,
    intro: `These terms apply to your use of ${BUSINESS.website} and to every purchase you make from us. By using the site or placing an order, you agree to them.`,
    sections: [
      ['About us', `${BUSINESS.website} is owned and run by ${BUSINESS.legalName}, ${BUSINESS.address}. You can reach us at ${MAIL}.`],
      ['What we sell', 'We sell digital products only, such as ebooks, PDF guides, templates, planners and printables. No physical item is shipped. Each product page lists the file format and, where relevant, the page count and file size, so you can check that it suits your device before you buy.'],
      ['Using the site', [
        'You must be at least 18 years old, or use the site with the involvement of a parent or guardian, to place an order.',
        'You agree to give accurate details, to keep your account secure, and not to misuse the site, for example by trying to disrupt it, access it without permission or place fraudulent orders.',
      ]],
      ['Prices and payment', [
        'All prices are in Indian Rupees (INR) and include applicable taxes unless stated otherwise. Prices can change without notice, but the price shown at checkout is the price you pay.',
        'Your order is confirmed only after your payment has been successfully received through Cashfree Payments.',
        'We may refuse or cancel an order if a price or product description was clearly wrong, or if we suspect fraud. If we cancel an order you have paid for, we refund the full amount to your original payment method.',
      ]],
      ['Delivery', 'After your payment is confirmed, your files are available to download from the order page and My Account, and we email you a link to your order. Our Shipping & Delivery Policy has the details.'],
      ['Your licence to use the files', [
        `When you buy a product, you get a personal, non-exclusive, non-transferable licence to download and use it for your own personal use. The content remains the property of ${BUSINESS.name} or its authors.`,
        'You may not:',
        [
          'share, upload, resell, sublicense or give away the files or download links;',
          'copy the content into another product, course or publication; or',
          'remove copyright notices or claim the content as your own.',
        ],
        'Templates may be edited and used for your own projects. If a product comes with different licence terms, such as a commercial-use licence, those terms are shown on its product page and apply instead.',
      ]],
      ['Coupons', 'Coupon codes are subject to their own conditions, such as a minimum order value or an expiry date. Only one coupon can be used per order, and coupons have no cash value.'],
      ['Refunds', 'Cancellations and refunds are covered by our Refund & Cancellation Policy, which forms part of these terms.'],
      ['Content and results', 'Our products are for general information and education. They are not professional, legal, medical or financial advice, and we can’t guarantee any particular result from using them.'],
      ['Intellectual property', `All content on this site and in our products, including text, images, logos, designs and files, belongs to ${BUSINESS.name} or its licensors and is protected by copyright law. Sharing or distributing our files without permission may lead to your account being closed and legal action.`],
      ['Limitation of liability', 'To the extent the law allows, our liability for any order is limited to the amount you paid for it. We are not responsible for problems caused by your device, software or internet connection, or by events beyond our reasonable control.'],
      ['Governing law', 'These terms are governed by the laws of India. Any dispute is subject to the exclusive jurisdiction of the courts at Gurugram, Haryana.'],
      ['Changes to these terms', 'We may update these terms from time to time. The version on this page at the time you place an order applies to that order.'],
    ],
  },

  'refund-policy': {
    eyebrow: 'Customer Care',
    title: 'Refund & Cancellation Policy',
    updated: UPDATED,
    intro: 'Our products are digital files that are delivered instantly and can’t be returned. Here’s when we give refunds, and how to ask for one.',
    sections: [
      ['Cancellations', [
        'Because your files are made available as soon as your payment is confirmed, an order can’t be cancelled once it has been paid for.',
        'If your payment fails or is left incomplete, no order is created. If money was taken from your account for a failed payment, it is usually returned automatically by your bank or Cashfree within 5–7 business days. If it isn’t, email us and we’ll help.',
      ]],
      ['When you can get a refund', [
        'We give a full refund if:',
        [
          'you were charged more than once for the same order;',
          'the file is faulty, damaged or won’t open, and we can’t send you a working copy within 3 business days;',
          'you couldn’t download your files and we can’t fix this within 3 business days; or',
          'the product is materially different from its description on the product page.',
        ],
        'Please tell us about the problem within 7 days of your purchase.',
      ]],
      ['When we can’t give a refund', [
        'Because digital files can’t be returned once downloaded, we can’t give refunds:',
        [
          'if you change your mind after buying;',
          'if you bought the wrong product or bought a product twice by mistake and have already downloaded it;',
          'if the file format doesn’t suit your device, when the format was shown on the product page; or',
          'after 7 days from the date of purchase.',
        ],
        'If you buy a product twice by mistake and haven’t downloaded the second copy, write to us and we’ll refund it.',
      ]],
      ['How to ask for a refund', [
        [
          `Email ${MAIL} with your order number, the product name and a short description of the problem. Screenshots help.`,
          'We reply within 1–2 business days. Where we can fix the problem by sending a new file or link, we’ll do that first.',
          'If your refund is approved, we’ll confirm by email.',
        ],
      ]],
      ['How refunds are paid', 'Approved refunds are paid to your original payment method (card, UPI, net banking or wallet) within 5–7 business days of approval. Your bank may take a few extra days to show the credit. If a coupon was used, the refund is the amount you actually paid.'],
      ['After a refund', 'Once a product is refunded, your licence to use it ends and its downloads are switched off. Please delete any copies you downloaded.'],
    ],
  },

  'shipping-policy': {
    eyebrow: 'Customer Care',
    title: 'Shipping & Delivery Policy',
    updated: UPDATED,
    intro: 'Everything we sell is a digital product. Nothing is shipped: your files are delivered online, straight after payment.',
    sections: [
      ['No physical shipping', 'We do not ship any physical goods, so there are no shipping charges, courier fees or delivery addresses. You can buy from anywhere in India.'],
      ['How you receive your files', [
        [
          'Once your payment is confirmed, the order page shows a download button for each file.',
          'We also email you a link to your order, at the address you signed in with.',
          'You can download your files again at any time from My Account.',
        ],
      ]],
      ['Delivery time', [
        'Delivery is usually instant, within a few minutes of a successful payment.',
        `In rare cases, such as a delay in confirming your payment, it can take up to 24 hours. If you haven’t received your files after 24 hours, email ${MAIL} with your order number and we’ll send them to you directly.`,
      ]],
      ['Download limits and access', [
        'For security, each time you click Download we create a private link that works once and only for a few minutes. Just click Download again whenever you need the file.',
        'Some products allow a set number of downloads per file, or can be downloaded for a set number of days after purchase. Any such limit is shown on the product page before you buy, and the downloads left are shown next to each file.',
      ]],
      ['Before you buy', 'Each product page lists the file format (for example PDF, EPUB or ZIP) and, where relevant, the page count and file size. Please check that your device has an app that can open that format. Most phones, tablets and computers can open PDF files without any extra app.'],
      ['Can’t find the email?', `You don’t need the email to get your files: sign in with the same email address and open My Account. If you can’t find the email, check your spam or promotions folder, or write to ${MAIL}.`],
    ],
  },
}

/** Old slugs that now live elsewhere. */
export const PAGE_REDIRECTS = {
  'shipping-returns': 'shipping-policy',
  shipping: 'shipping-policy',
  delivery: 'shipping-policy',
  refund: 'refund-policy',
  returns: 'refund-policy',
}
