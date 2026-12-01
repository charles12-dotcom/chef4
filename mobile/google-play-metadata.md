# CHEF4 Android & Google Play Publishing Specification
## App ID: com.chefo.app
## Target SDK: Android 15 (API level 35) & Min SDK: Android 7.0 (API level 24)

### 1. Store Listing Metadata
- **App Title**: CHEFO: Gourmet Food & Delivery
- **Short Description**: Premium dining, artisan bakeries, organic grocers & verified delivery.
- **Full Description**:
  CHEFO connects you with verified culinary artisans, Michelin-calibre chefs, heritage bakeries, organic grocery stores, and luxury gift creators in your city.
  
  Unlike generic food delivery platforms, CHEFO operates on three fundamental pillars:
  1. ORDER ACCURACY GUARANTEE: Every kitchen and merchant verifies each prepared item against our digital checklist before packaging. Customer substitution approval is required if any item is out of stock.
  2. TRANSPARENT PRICING: 100% upfront fee transparency. No hidden markups. Clear distance rates and fair compensation for courier partners.
  3. SECURE PIN DELIVERY: Every handoff is confirmed with a 6-digit cryptographic PIN, ensuring food reaches the intended customer securely.
  
  CHEFO PLUS MEMBERSHIP:
  Join CHEFO Plus to enjoy unlimited ₦0 delivery fees on orders over ₦10,000, priority driver dispatch in rain and peak periods, and instant automated refund protection.

### 2. Category & Rating
- **Category**: Food & Drink / Shopping
- **Content Rating**: Everyone (PEGI 3 / ESRB Everyone)
- **Primary Hubs**: Lagos, London, New York

### 3. Permissions & Security Disclosures
- `android.permission.ACCESS_FINE_LOCATION` (Required for live courier dispatch and delivery location adjustment)
- `android.permission.POST_NOTIFICATIONS` (Order status, preparation checklist updates, and courier arrival)
- `android.permission.INTERNET` (Encrypted HTTPS communication with CHEFO API)
- Zero third-party tracker ad networks. All payment processing conducted via PCI-DSS certified gateway SDKs (Paystack, Flutterwave, Stripe).

### 4. Graphic Assets Manifest
- High-res icon: 512x512 px PNG with rounded square format
- Feature Graphic: 1024x500 px JPEG/PNG
- Phone Screenshots: 6x high-resolution mockups showcasing:
  1. Light-First Dining Discovery & Category Filters
  2. Restaurant Menu with Customization Modifiers
  3. Transparent Pricing Checkout Breakdown
  4. Live Order Pipeline with 6-digit Customer Handoff PIN
  5. Kitchen Preparation Checklist & Item Substitution Approval
  6. Integrated Customer Protection & Instant Refund Resolution
