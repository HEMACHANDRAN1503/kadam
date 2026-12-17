# Kadam — a sneaker store for India

[Open Kadam](https://hemachandran1503.github.io/kadam/) · [Watch the walkthrough](https://hemachandran1503.github.io/kadam/walkthrough.mp4) · [Mobile and desktop screenshots](screens/)

## Run locally

Open `index.html` in Chrome or Edge. For a local web server, run `python -m http.server 8080` in this folder and open http://localhost:8080. Run `node test.cjs` for the pricing and validation checks. No package installation or API keys are needed.

## Design decisions

Kadam means a step. The two chevrons in the wordmark echo the panels on the shoes. A condensed headline, a warm grey studio background and red discount labels keep the shoes and their prices easy to compare. Dilli, Gully and Sahyadri give the collection a local identity.

The first tap opens the size picker. Its Add button stays disabled until the shopper chooses a size. Changing to a size already in the bag combines the quantities. The coupon list sorts by rupees saved after caps, so the largest advertised percentage may lose to a flat discount.

## Architecture

Plain HTML, CSS and JavaScript keep this five-screen prototype easy to run and inspect. All images and fonts are local.

- `store.js` defines the catalogue and the pure price calculation. The bag stores product IDs, UK sizes and quantities. Each render derives prices from those IDs.
- `app.js` handles screen changes, catalogue controls and local storage. The bag, coupon code, wishlist and last successful payment method persist. No payment credentials or delivery addresses are stored.
- `bag.js` renders line items, coupon eligibility and the shared order summary.
- `checkout.js` handles the temporary address, payment validation and order snapshot. A modal blocks repeat payments. Confirmation clears the stored bag immediately so a refresh cannot restore a completed purchase.

Delivery costs ₹49 through ₹999 and is free from ₹1,000, based on sale prices before the coupon. Percentage savings round to the nearest rupee. Cash on delivery uses the final payable amount and requires less than ₹5,000. Delivery estimates add four calendar days.

## Try the edge cases

1. Add Bandra High at ₹899. Delivery adds ₹49. Increase to two, apply FIRST200, then reduce to one. The coupon drops out and delivery returns.
2. Add Dilli 01 and Gully Club. DOUBLE saves ₹650, beating the capped KADAM15. The final total is ₹3,548.
3. Enter `fail@upi` and retry with `demo@upi`. Card checkout accepts only the displayed test numbers. Use 12/32, 123 and Demo User. All payment methods are simulated. Use fictional address information only.
4. Try two Sahyadri pairs. Cash on delivery is disabled.

## Accessibility and review

The store supports keyboard controls, a skip link, status announcements and reduced motion. The fixed footer credits Hemachandran. On phones, the payment button sits above it. After a removal, use the Undo button or Ctrl/Cmd + Z while the message is visible.

Checks in Chrome covered the five screens, size dialog, card form, a saved demo card, coupon invalidation, bag persistence, a failed UPI payment, retry and cash on delivery. Automated axe-core checks at 360px and 1440px complement keyboard testing. They cannot establish full WCAG conformance.

## Trade-offs and next steps

The catalogue uses one generated studio image sheet for consistent lighting. This loads all twelve shoes together. A larger store would benefit from separate responsive images. Screen changes move focus to the new main heading region. After a quantity change, focus returns to the relevant control. Next steps include browser history, more size guidance and cross-browser coverage. Inventory, payments, addresses and fulfilment are simulated.

Built with AI assistance for implementation, original product imagery and browser testing. Barlow Condensed and DM Sans are bundled with their licenses in assets.
