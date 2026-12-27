import type { NewRequest } from "../shared";

// Minutes before the database's first run. All examples are fictional.
export const samples: (NewRequest & {
  minutesAgo: number;
  offers: number[];
})[] = [
  {
    title: "Service two split AC units",
    city: "Dubai",
    category: "AC maintenance",
    budget: "450",
    minutesAgo: 12,
    offers: [380, 425, 460],
  },
  {
    title: "Deep clean a 2-bedroom apartment",
    city: "Abu Dhabi",
    category: "Cleaning",
    budget: "350",
    minutesAgo: 36,
    offers: [290, 310, 320, 340, 360],
  },
  {
    title: "Move furniture from Al Nahda to Al Majaz",
    city: "Sharjah",
    category: "Moving",
    budget: "1200",
    minutesAgo: 65,
    offers: [1100, 1250],
  },
  {
    title: "Repaint living room and hallway",
    city: "Dubai",
    category: "Painting",
    budget: "850",
    minutesAgo: 139,
    offers: [],
  },
  {
    title: "Fix a leak under the kitchen sink",
    city: "Ajman",
    category: "Plumbing",
    budget: "180",
    minutesAgo: 222,
    offers: [160],
  },
  {
    title: "Install three pendant lights",
    city: "Dubai",
    category: "Electrical",
    budget: "275",
    minutesAgo: 298,
    offers: [200, 240, 245, 280],
  },
  {
    title: "Clean AC ducts in a villa",
    city: "Al Ain",
    category: "AC maintenance",
    budget: "800",
    minutesAgo: 403,
    offers: [750, 800],
  },
  {
    title: "Move a piano to a ground floor flat",
    city: "Abu Dhabi",
    category: "Moving",
    budget: "600",
    minutesAgo: 580,
    offers: [],
  },
  {
    title: "Replace a bathroom mixer tap",
    city: "Sharjah",
    category: "Plumbing",
    budget: "220",
    minutesAgo: 910,
    offers: [175, 210],
  },
  {
    title: "Clean sofa and two armchairs",
    city: "Dubai",
    category: "Cleaning",
    budget: "300",
    minutesAgo: 1450,
    offers: [240, 255, 315],
  },
  {
    title: "Repair a faulty power outlet",
    city: "Ras Al Khaimah",
    category: "Electrical",
    budget: "150",
    minutesAgo: 1830,
    offers: [125],
  },
  {
    title: "Paint the exterior of a townhouse",
    city: "Fujairah",
    category: "Painting",
    budget: "2600",
    minutesAgo: 3110,
    offers: [2350, 2500, 2700],
  },
];
