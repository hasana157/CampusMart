import {
  ProductStatus,
  VendorStatus,
  type Category,
  type Product,
  type Review,
  type User,
  type Vendor,
} from "@prisma/client";

const createdAt = new Date("2026-08-15T12:00:00.000Z");

export const mockVendors: Vendor[] = [
  {
    id: "vendor-ali-ahmed",
    ownerId: "owner-ali",
    slug: "ali-ahmed",
    name: "Ali Ahmed",
    description: "Student tech and carefully kept essentials, ready for a new owner.",
    status: VendorStatus.APPROVED,
  },
  {
    id: "vendor-sara-khan",
    ownerId: "owner-sara",
    slug: "sara-khan",
    name: "Sara Khan",
    description: "Affordable course books, study supplies, and useful campus finds.",
    status: VendorStatus.APPROVED,
  },
  {
    id: "vendor-usman-raza",
    ownerId: "owner-usman",
    slug: "usman-raza",
    name: "Usman Raza",
    description: "Practical finds for your room, desk, and daily campus life.",
    status: VendorStatus.APPROVED,
  },
];

const categoryDefinitions = [
  { id: "electronics", slug: "electronics", name: "Electronics", parentId: null, path: "electronics" },
  { id: "books", slug: "books", name: "Books", parentId: null, path: "books" },
  { id: "fashion", slug: "fashion", name: "Fashion", parentId: null, path: "fashion" },
  { id: "furniture", slug: "furniture", name: "Furniture", parentId: null, path: "furniture" },
  { id: "stationery", slug: "stationery", name: "Stationery", parentId: null, path: "stationery" },
  { id: "accessories", slug: "accessories", name: "Accessories", parentId: null, path: "accessories" },
  { id: "computing", slug: "computing", name: "Computing", parentId: "electronics", path: "electronics/computing" },
  { id: "audio", slug: "audio", name: "Audio", parentId: "electronics", path: "electronics/audio" },
  { id: "textbooks", slug: "textbooks", name: "Textbooks", parentId: "books", path: "books/textbooks" },
  { id: "fiction", slug: "fiction", name: "Fiction", parentId: "books", path: "books/fiction" },
  { id: "clothing", slug: "clothing", name: "Clothing", parentId: "fashion", path: "fashion/clothing" },
  { id: "fashion-accessories", slug: "accessories", name: "Fashion accessories", parentId: "fashion", path: "fashion/accessories" },
  { id: "dorm", slug: "dorm", name: "Dorm room", parentId: "furniture", path: "furniture/dorm" },
  { id: "study-space", slug: "study-space", name: "Study space", parentId: "furniture", path: "furniture/study-space" },
  { id: "writing", slug: "writing", name: "Writing", parentId: "stationery", path: "stationery/writing" },
  { id: "organization", slug: "organization", name: "Organization", parentId: "stationery", path: "stationery/organization" },
  { id: "bags", slug: "bags", name: "Bags", parentId: "accessories", path: "accessories/bags" },
  { id: "campus-life", slug: "campus-life", name: "Campus life", parentId: "accessories", path: "accessories/campus-life" },
] as const;

export const mockCategories: Category[] = categoryDefinitions.map((category) => ({
  ...category,
}));

const productDefinitions = [
  ["macbook-air-m2", "MacBook Air M2", "Lightweight laptop in excellent condition for classes and projects.", 145000, 1, "computing", 0],
  ["usb-c-hub", "USB-C Hub", "A compact multi-port hub for a tidy study setup.", 3200, 8, "computing", 0],
  ["wireless-headphones", "Wireless Headphones", "Comfortable wireless headphones with clear sound and long battery life.", 7800, 4, "audio", 2],
  ["bluetooth-speaker", "Bluetooth Speaker", "Portable speaker with a warm sound, ideal for a shared room.", 4500, 5, "audio", 2],
  ["calculus-textbook", "Calculus Textbook", "A well-kept course textbook with clean pages and helpful notes.", 1800, 3, "textbooks", 1],
  ["intro-to-psychology", "Introduction to Psychology", "Popular course text with a gently used cover.", 2200, 2, "textbooks", 1],
  ["biology-lab-manual", "Biology Lab Manual", "Current lab manual with unmarked pages.", 950, 6, "textbooks", 1],
  ["the-midnight-library", "The Midnight Library", "A gently read paperback for your next study break.", 850, 1, "fiction", 1],
  ["campus-hoodie", "Campus Hoodie", "A soft, warm hoodie in great condition.", 2600, 5, "clothing", 0],
  ["denim-jacket", "Denim Jacket", "Classic denim jacket with plenty of life left.", 3400, 2, "clothing", 0],
  ["knit-scarf", "Knit Scarf", "Hand-knit scarf for cool mornings on campus.", 1200, 4, "fashion-accessories", 1],
  ["canvas-tote", "Canvas Tote Bag", "Reusable canvas tote with reinforced handles.", 700, 9, "fashion-accessories", 1],
  ["study-desk", "Compact Study Desk", "Compact desk with a spacious top, perfect for a dorm room.", 6800, 1, "study-space", 2],
  ["desk-lamp", "Adjustable Desk Lamp", "Flexible reading lamp with a sturdy weighted base.", 1900, 7, "study-space", 2],
  ["bedside-shelf", "Bedside Shelf", "Space-saving shelf that fits neatly beside a bed.", 2500, 0, "dorm", 2],
  ["folding-chair", "Folding Chair", "Lightweight extra chair for a dorm or shared study space.", 1500, 2, "dorm", 2],
  ["gel-pen-set", "Gel Pen Set", "Smooth-writing pens in a set of six assorted colours.", 500, 12, "writing", 1],
  ["mechanical-pencil", "Mechanical Pencil", "Reliable 0.5 mm pencil with spare lead included.", 350, 10, "writing", 1],
  ["dot-grid-notebook", "Dot Grid Notebook", "Hardcover notebook with thick, fountain-pen-friendly paper.", 900, 8, "organization", 1],
  ["weekly-planner", "Weekly Study Planner", "Undated planner to organize assignments and exam weeks.", 650, 6, "organization", 1],
  ["laptop-backpack", "Laptop Backpack", "Padded laptop sleeve and roomy compartments for daily use.", 3100, 3, "bags", 0],
  ["water-bottle", "Insulated Water Bottle", "Reusable bottle that keeps drinks cold through long classes.", 1100, 7, "campus-life", 2],
  ["calculator", "Scientific Calculator", "Reliable scientific calculator for coursework and exams.", 2100, 4, "computing", 0],
  ["wireless-mouse", "Wireless Mouse", "Comfortable wireless mouse with a compact receiver.", 900, 5, "computing", 0],
  ["noise-reducing-earbuds", "Noise-Reducing Earbuds", "In-ear headphones with a snug fit for focused study.", 2800, 2, "audio", 2],
  ["chemistry-textbook", "Chemistry: The Central Science", "Course textbook with tidy pages and no missing sections.", 2400, 1, "textbooks", 1],
  ["world-history-reader", "World History Reader", "Anthology used in the introductory history course.", 1300, 3, "textbooks", 1],
  ["short-story-collection", "Short Story Collection", "A collection of contemporary short fiction in paperback.", 600, 4, "fiction", 1],
  ["cotton-campus-tee", "Cotton Campus Tee", "Comfortable everyday tee in excellent condition.", 900, 6, "clothing", 0],
  ["rain-jacket", "Lightweight Rain Jacket", "Packable rain layer for unpredictable campus weather.", 2200, 1, "clothing", 0],
  ["leather-card-holder", "Leather Card Holder", "Slim card holder for an ID, transit pass, and essentials.", 800, 3, "fashion-accessories", 1],
  ["wristwatch", "Everyday Wristwatch", "Simple, reliable watch with a comfortable strap.", 1700, 1, "fashion-accessories", 0],
  ["storage-crates", "Stackable Storage Crates", "Two sturdy crates for organizing a small dorm room.", 1400, 5, "dorm", 2],
  ["monitor-stand", "Wooden Monitor Stand", "Raises a screen to a comfortable height and adds desk storage.", 1800, 2, "study-space", 2],
  ["highlighters", "Pastel Highlighter Set", "Five pastel highlighters with smooth, even ink.", 450, 15, "writing", 1],
  ["sticky-notes", "Reusable Sticky Notes", "A pack of colourful notes for reminders and study sessions.", 300, 11, "organization", 1],
  ["messenger-bag", "Canvas Messenger Bag", "Everyday messenger bag with a padded tablet pocket.", 1900, 2, "bags", 0],
  ["bike-lock", "U-Lock for Campus", "Solid U-lock with two keys for securing a campus bike.", 1600, 4, "campus-life", 2],
  ["portable-charger", "Portable Charger", "Pocket-sized power bank for a full day of lectures.", 2400, 3, "computing", 0],
  ["foam-roller", "Compact Foam Roller", "Lightweight recovery roller for an active campus routine.", 1000, 0, "campus-life", 2],
] as const;

export const mockProducts: Product[] = productDefinitions.map(
  ([id, title, description, priceCents, stock, categoryId, vendorIndex], index) => ({
    id,
    title,
    description,
    priceCents,
    stock,
    categoryId: categoryDefinitions.find((category) => category.id === categoryId)?.id ?? categoryId,
    vendorId: mockVendors[vendorIndex]?.id ?? mockVendors[0].id,
    status: ProductStatus.PUBLISHED,
    createdAt: new Date(createdAt.getTime() - index * 86_400_000),
    updatedAt: new Date(createdAt.getTime() - index * 86_400_000),
  }),
);

const reviewer: Pick<User, "name"> = { name: "Jamie Lee" };

export type MockReview = Review & { user: Pick<User, "name"> };

export const mockReviews: MockReview[] = [
  {
    id: "review-macbook",
    productId: "macbook-air-m2",
    userId: "reviewer-jamie",
    rating: 5,
    body: "Exactly as described and a smooth handoff. Great for lectures.",
    createdAt: new Date("2026-08-20T12:00:00.000Z"),
    user: reviewer,
  },
  {
    id: "review-calculus",
    productId: "calculus-textbook",
    userId: "reviewer-jamie",
    rating: 4,
    body: "Useful notes in the margins and all the pages are in great shape.",
    createdAt: new Date("2026-08-19T12:00:00.000Z"),
    user: reviewer,
  },
  {
    id: "review-headphones",
    productId: "wireless-headphones",
    userId: "reviewer-jamie",
    rating: 5,
    body: "Comfortable for long study sessions and battery life is excellent.",
    createdAt: new Date("2026-08-18T12:00:00.000Z"),
    user: reviewer,
  },
];

export type HelpArticle = {
  slug: string[];
  title: string;
  description: string;
  paragraphs: string[];
};

export const mockHelpArticles: HelpArticle[] = [
  {
    slug: [],
    title: "CampusMart Help Centre",
    description: "Find quick answers about browsing, buying, and selling on CampusMart.",
    paragraphs: [
      "CampusMart helps students discover useful items offered by approved campus vendors.",
      "Choose a topic below for guidance on orders, seller profiles, or keeping your account safe.",
    ],
  },
  {
    slug: ["buying"],
    title: "Buying on CampusMart",
    description: "How to find an item, contact a seller, and arrange a campus handoff.",
    paragraphs: [
      "Browse the catalogue or use filters to find items that fit your needs and budget.",
      "A reservation holds an item while you coordinate a pickup with the seller. Confirm the details before meeting.",
    ],
  },
  {
    slug: ["selling"],
    title: "Selling on CampusMart",
    description: "Tips for listing items and coordinating a safe pickup.",
    paragraphs: [
      "Approved vendors can publish accurate descriptions, clear photos, and current stock information.",
      "Agree on a public campus pickup point and communicate any changes through the marketplace.",
    ],
  },
  {
    slug: ["reservations"],
    title: "Reservations and pickups",
    description: "Understand item reservations and pickup arrangements.",
    paragraphs: [
      "Check the reservation details and pickup location with the vendor before you travel.",
      "If a reservation action is unavailable, contact the vendor through their profile and try again later.",
    ],
  },
  {
    slug: ["account"],
    title: "Account and privacy",
    description: "Keep your account details safe and understand marketplace privacy.",
    paragraphs: [
      "Use a unique password and do not share sign-in details or verification codes.",
      "Only share the information needed to coordinate a transaction, and meet in a public place on campus.",
    ],
  },
];

export const featuredProductIds = [
  "macbook-air-m2",
  "calculus-textbook",
  "wireless-headphones",
  "study-desk",
  "campus-hoodie",
  "portable-charger",
];
