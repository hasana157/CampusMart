/**
 * CampusMart seed script (Member 2).
 *
 * Produces: 1 admin, 50 vendor owners + 50 vendors, 449 buyers (500 users total),
 * 8 top-level + 32 child categories, 2,000 products with images, 5,000 orders
 * with items, plus reviews and wishlist rows.
 *
 * Deterministic: a fixed random seed means every run yields the same data,
 * which keeps EXPLAIN ANALYZE evidence reproducible.
 *
 * Run: npm run db:seed   (safe to re-run, it wipes and refills every table)
 */
import { PrismaPg } from "@prisma/adapter-pg";
import {
  OrderStatus,
  Prisma,
  PrismaClient,
  ProductStatus,
  Role,
  VendorStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";

try {
  process.loadEnvFile(".env");
} catch {
  // No .env file: fall back to DATABASE_URL from the shell or the local default.
}

const DATABASE_URL =
  process.env.DATABASE_URL ??
  "postgresql://postgres:postgres@localhost:5432/campusmart?schema=public";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: DATABASE_URL }),
});

// ---- Targets (from the project brief) -------------------------------------
const VENDOR_COUNT = 50;
const USER_COUNT = 500; // 1 admin + 50 vendor owners + 449 buyers
const PRODUCT_COUNT = 2000;
const ORDER_COUNT = 5000;
const WISHLIST_COUNT = 1500;
const DEMO_PASSWORD = "Password123!";

// ---- Deterministic random helpers ------------------------------------------
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20260601);
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const pick = <T>(list: readonly T[]): T => list[Math.floor(rand() * list.length)];
const pad = (n: number, width: number) => String(n).padStart(width, "0");

const EPOCH = Date.UTC(2026, 5, 1); // fixed "now" so createdAt values are stable
const DAY = 86_400_000;

async function insertInBatches<T>(
  label: string,
  rows: T[],
  insert: (batch: T[]) => Promise<unknown>,
  size = 1000,
) {
  for (let i = 0; i < rows.length; i += size) {
    await insert(rows.slice(i, i + size));
  }
  console.log(`  inserted ${rows.length.toLocaleString()} ${label}`);
}

// ---- Static content ---------------------------------------------------------
const FIRST_NAMES = [
  "Ali", "Ayesha", "Hamza", "Fatima", "Usman", "Zainab", "Bilal", "Maryam", "Hassan", "Hira",
  "Ahmed", "Sana", "Omar", "Noor", "Daniyal", "Iqra", "Saad", "Khadija", "Talha", "Laiba",
];
const LAST_NAMES = [
  "Khan", "Ahmed", "Malik", "Sheikh", "Raza", "Butt", "Chaudhry", "Qureshi", "Siddiqui", "Mirza",
  "Iqbal", "Hussain", "Javed", "Akhtar", "Farooq",
];

const CATEGORY_TREE: Record<string, { name: string; children: string[]; nouns: string[] }> = {
  electronics: {
    name: "Electronics",
    children: ["laptops", "phones", "accessories", "audio"],
    nouns: ["Laptop", "Smartphone", "Charger", "Headphones", "Power Bank", "Keyboard", "Mouse"],
  },
  books: {
    name: "Books",
    children: ["textbooks", "novels", "notes", "reference"],
    nouns: ["Textbook", "Novel", "Study Notes", "Past Papers", "Reference Guide", "Workbook"],
  },
  clothing: {
    name: "Clothing",
    children: ["tops", "bottoms", "outerwear", "footwear"],
    nouns: ["Hoodie", "T-Shirt", "Jeans", "Jacket", "Sneakers", "Kurta", "Scarf"],
  },
  furniture: {
    name: "Furniture",
    children: ["desks", "chairs", "storage", "lighting"],
    nouns: ["Study Desk", "Chair", "Bookshelf", "Desk Lamp", "Storage Box", "Mattress"],
  },
  stationery: {
    name: "Stationery",
    children: ["pens", "notebooks", "art", "supplies"],
    nouns: ["Pen Set", "Notebook", "Marker Pack", "Calculator", "Geometry Box", "Sketchbook"],
  },
  food: {
    name: "Food and Drinks",
    children: ["snacks", "beverages", "homemade", "catering"],
    nouns: ["Snack Box", "Cookies", "Cold Coffee", "Biryani Tray", "Brownies", "Samosa Pack"],
  },
  sports: {
    name: "Sports",
    children: ["cricket", "football", "fitness", "outdoor"],
    nouns: ["Cricket Bat", "Football", "Dumbbells", "Yoga Mat", "Badminton Racket", "Backpack"],
  },
  services: {
    name: "Services",
    children: ["tutoring", "printing", "repairs", "design"],
    nouns: ["Tutoring Hour", "Print Bundle", "Laptop Repair", "Poster Design", "Resume Review"],
  },
};

const ADJECTIVES = ["Premium", "Compact", "Classic", "Budget", "Durable", "Lightweight", "Eco", "Pro", "Everyday", "Limited"];
const CONDITIONS = ["Brand new", "Like new", "Gently used", "Well kept"];
const STORE_WORDS = ["Corner", "Hub", "Depot", "Point", "Mart", "Shack", "Exchange", "Bazaar", "Studio", "Nook"];
const REVIEW_BODIES = [
  "Exactly as described, great value for a student budget.",
  "Fast handover on campus and the seller was very helpful.",
  "Good quality but the packaging could be better.",
  "Works perfectly, would buy from this vendor again.",
  "Decent product, slightly smaller than I expected.",
  "Excellent condition and fairly priced.",
  "Not bad overall, delivery took a little longer than promised.",
  "Highly recommended, saved me a lot of money this semester.",
];

// ---- Main -----------------------------------------------------------------
async function wipe() {
  console.log("Clearing existing data...");
  await prisma.review.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.user.deleteMany();
}

async function main() {
  const started = Date.now();
  await wipe();

  console.log("Hashing demo password...");
  // One hash shared by every demo account (cost 10) keeps seeding fast.
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // ---- Users ----
  const users: Prisma.UserCreateManyInput[] = [];
  const vendorOwnerIds: string[] = [];
  const buyerIds: string[] = [];

  for (let i = 0; i < USER_COUNT; i++) {
    let role: Role;
    let id: string;
    let email: string;
    if (i === 0) {
      role = Role.ADMIN;
      id = "user_admin";
      email = "admin@campusmart.test";
    } else if (i <= VENDOR_COUNT) {
      role = Role.VENDOR;
      id = `user_vendor_${pad(i, 3)}`;
      email = `vendor${pad(i, 2)}@campusmart.test`;
      vendorOwnerIds.push(id);
    } else {
      role = Role.BUYER;
      id = `user_buyer_${pad(i, 3)}`;
      email = `buyer${pad(i, 3)}@campusmart.test`;
      buyerIds.push(id);
    }
    users.push({
      id,
      email,
      passwordHash,
      name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      role,
      createdAt: new Date(EPOCH - int(30, 365) * DAY),
    });
  }
  await insertInBatches("users", users, (data) => prisma.user.createMany({ data }));

  // ---- Vendors ----
  const vendors: Prisma.VendorCreateManyInput[] = vendorOwnerIds.map((ownerId, idx) => {
    const n = idx + 1;
    let status: VendorStatus = VendorStatus.APPROVED;
    if (n % 25 === 0) status = VendorStatus.PENDING; // vendors 25, 50
    else if (n % 17 === 0) status = VendorStatus.SUSPENDED; // vendors 17, 34
    const name = `${pick(LAST_NAMES)} ${pick(STORE_WORDS)}`;
    return {
      id: `vendor_${pad(n, 3)}`,
      ownerId,
      slug: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${pad(n, 2)}`,
      name,
      description: `${name} sells student essentials on campus. Pickup near the main library.`,
      status,
    };
  });
  await insertInBatches("vendors", vendors, (data) => prisma.vendor.createMany({ data }));

  // ---- Categories (top-level + children) ----
  const categories: Prisma.CategoryCreateManyInput[] = [];
  const leaves: { id: string; top: string }[] = [];
  for (const [topSlug, top] of Object.entries(CATEGORY_TREE)) {
    categories.push({
      id: `cat_${topSlug}`,
      parentId: null,
      slug: topSlug,
      name: top.name,
      path: topSlug,
    });
    for (const child of top.children) {
      const id = `cat_${topSlug}_${child}`;
      categories.push({
        id,
        parentId: `cat_${topSlug}`,
        slug: child,
        name: child.charAt(0).toUpperCase() + child.slice(1),
        path: `${topSlug}/${child}`,
      });
      leaves.push({ id, top: topSlug });
    }
  }
  // Parents are listed before children, so a single ordered insert is safe.
  await insertInBatches("categories", categories, (data) => prisma.category.createMany({ data }));

  // ---- Products + images ----
  const products: Prisma.ProductCreateManyInput[] = [];
  const images: Prisma.ProductImageCreateManyInput[] = [];
  const publishedProducts: { id: string; priceCents: number }[] = [];

  for (let i = 1; i <= PRODUCT_COUNT; i++) {
    const id = `product_${pad(i, 4)}`;
    const leaf = pick(leaves);
    const noun = pick(CATEGORY_TREE[leaf.top].nouns);
    const priceCents = int(200, 150_000);
    const published = rand() < 0.9;
    const status = published ? ProductStatus.PUBLISHED : ProductStatus.DRAFT;
    // ~10% sold out so stock badges and reservation failures can be demonstrated.
    const stock = rand() < 0.1 ? 0 : int(1, 60);
    // Strictly decreasing createdAt gives a stable order for keyset pagination.
    const createdAt = new Date(EPOCH - i * 7 * 60_000);

    products.push({
      id,
      vendorId: vendors[(i - 1) % VENDOR_COUNT].id as string,
      categoryId: leaf.id,
      title: `${pick(ADJECTIVES)} ${noun} #${i}`,
      description: `${pick(CONDITIONS)} ${noun.toLowerCase()} available for campus pickup. Message the vendor for bulk or bundle deals.`,
      priceCents,
      stock,
      status,
      createdAt,
      updatedAt: createdAt,
    });
    if (published) publishedProducts.push({ id, priceCents });

    const imageCount = int(1, 3);
    for (let p = 0; p < imageCount; p++) {
      images.push({
        id: `${id}_img${p}`,
        productId: id,
        url: `https://picsum.photos/seed/campusmart-${i}-${p}/800/600`,
        position: p,
      });
    }
  }
  await insertInBatches("products", products, (data) => prisma.product.createMany({ data }));
  await insertInBatches("product images", images, (data) => prisma.productImage.createMany({ data }));

  // ---- Orders + items ----
  const orders: Prisma.OrderCreateManyInput[] = [];
  const orderItems: Prisma.OrderItemCreateManyInput[] = [];
  const completedPairs: { buyerId: string; productId: string }[] = [];

  const statusFor = (r: number): OrderStatus =>
    r < 0.5 ? OrderStatus.COMPLETED : r < 0.7 ? OrderStatus.CONFIRMED : r < 0.9 ? OrderStatus.RESERVED : OrderStatus.CANCELLED;

  for (let i = 1; i <= ORDER_COUNT; i++) {
    const orderId = `order_${pad(i, 4)}`;
    const buyerId = pick(buyerIds);
    const status = statusFor(rand());
    const lineCount = int(1, 3);
    const chosen = new Map<string, { id: string; priceCents: number }>();
    while (chosen.size < lineCount) {
      const p = pick(publishedProducts);
      chosen.set(p.id, p);
    }

    let totalCents = 0;
    let line = 0;
    for (const p of chosen.values()) {
      const quantity = int(1, 3);
      totalCents += p.priceCents * quantity;
      orderItems.push({
        id: `${orderId}_item${line++}`,
        orderId,
        productId: p.id,
        quantity,
        unitPriceCents: p.priceCents,
      });
      if (status === OrderStatus.COMPLETED) completedPairs.push({ buyerId, productId: p.id });
    }
    orders.push({
      id: orderId,
      buyerId,
      status,
      totalCents,
      createdAt: new Date(EPOCH - int(0, 120) * DAY - int(0, 86_399) * 1000),
    });
  }
  await insertInBatches("orders", orders, (data) => prisma.order.createMany({ data }));
  await insertInBatches("order items", orderItems, (data) => prisma.orderItem.createMany({ data }));

  // ---- Reviews (only buyers with a completed order, one per product) ----
  const seenReviews = new Set<string>();
  const reviews: Prisma.ReviewCreateManyInput[] = [];
  for (const pair of completedPairs) {
    const key = `${pair.buyerId}:${pair.productId}`;
    if (seenReviews.has(key) || rand() > 0.3) continue;
    seenReviews.add(key);
    reviews.push({
      id: `review_${pad(reviews.length + 1, 5)}`,
      productId: pair.productId,
      userId: pair.buyerId,
      rating: rand() < 0.7 ? int(4, 5) : int(1, 3),
      body: pick(REVIEW_BODIES),
      createdAt: new Date(EPOCH - int(0, 90) * DAY),
    });
  }
  await insertInBatches("reviews", reviews, (data) => prisma.review.createMany({ data }));

  // ---- Wishlist ----
  const seenWishlist = new Set<string>();
  const wishlist: Prisma.WishlistItemCreateManyInput[] = [];
  while (wishlist.length < WISHLIST_COUNT) {
    const userId = pick(buyerIds);
    const productId = pick(publishedProducts).id;
    const key = `${userId}:${productId}`;
    if (seenWishlist.has(key)) continue;
    seenWishlist.add(key);
    wishlist.push({ userId, productId });
  }
  await insertInBatches("wishlist items", wishlist, (data) => prisma.wishlistItem.createMany({ data }));

  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`\nSeed finished in ${seconds}s`);
  console.log(`Demo logins (password: ${DEMO_PASSWORD})`);
  console.log("  admin  -> admin@campusmart.test");
  console.log("  vendor -> vendor01@campusmart.test");
  console.log("  buyer  -> buyer051@campusmart.test");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
