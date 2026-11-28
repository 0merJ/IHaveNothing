import type { ClothingCategory } from "@/lib/wardrobe/types";

export { clothingCategories } from "@/lib/wardrobe/types";
export type { ClothingCategory } from "@/lib/wardrobe/types";

export type ClothingItem = {
  id: string;
  name: string;
  category: ClothingCategory;
  subcategory: string;
  brand: string;
  colour: string;
  tags: string[];
  notes: string;
  image: string;
  addedAt: string;
};

export type Outfit = {
  id: string;
  name: string;
  description: string;
  itemIds: string[];
  tags: string[];
  favourite: boolean;
  wears: number;
  lastWorn: string | null;
  createdAt: string;
};

const image = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=82`;

export const clothingItems: ClothingItem[] = [
  {
    id: "ivory-tee",
    name: "Everyday cotton tee",
    category: "Tops",
    subcategory: "T-shirt",
    brand: "Arket",
    colour: "Ivory",
    tags: ["Everyday", "Casual", "Summer"],
    notes: "A relaxed fit that works with almost everything.",
    image: image("photo-1521572163474-6864f9cf17ab"),
    addedAt: "2026-11-27T09:00:00.000Z",
  },
  {
    id: "blue-oxford",
    name: "Blue Oxford shirt",
    category: "Tops",
    subcategory: "Shirt",
    brand: "COS",
    colour: "Pale blue",
    tags: ["Work", "Smart casual"],
    notes: "Slightly oversized through the shoulders.",
    image: image("photo-1603252110481-7ba873bf42ab"),
    addedAt: "2026-11-26T09:00:00.000Z",
  },
  {
    id: "oat-knit",
    name: "Soft wool crewneck",
    category: "Tops",
    subcategory: "Knitwear",
    brand: "Uniqlo",
    colour: "Oatmeal",
    tags: ["Winter", "Everyday"],
    notes: "Warm without feeling too heavy.",
    image: image("photo-1434389677669-e08b4cac3105"),
    addedAt: "2026-11-23T09:00:00.000Z",
  },
  {
    id: "black-turtleneck",
    name: "Black crewneck sweater",
    category: "Tops",
    subcategory: "Knitwear",
    brand: "Massimo Dutti",
    colour: "Black",
    tags: ["Smart", "Winter"],
    notes: "A clean, soft layer for colder days.",
    image: image("photo-1618354691551-44de113f0164"),
    addedAt: "2026-11-20T09:00:00.000Z",
  },
  {
    id: "straight-jeans",
    name: "Straight-leg denim",
    category: "Bottoms",
    subcategory: "Jeans",
    brand: "Levi's",
    colour: "Mid blue",
    tags: ["Everyday", "Casual"],
    notes: "A comfortable mid-rise pair.",
    image: image("photo-1598554747436-c9293d6a588f"),
    addedAt: "2026-11-25T09:00:00.000Z",
  },
  {
    id: "black-trousers",
    name: "Tailored wide-leg trouser",
    category: "Bottoms",
    subcategory: "Trousers",
    brand: "COS",
    colour: "Soft rose",
    tags: ["Work", "Smart"],
    notes: "Full length with a soft drape.",
    image: image("photo-1594633312681-425c7b97ccd1"),
    addedAt: "2026-11-22T09:00:00.000Z",
  },
  {
    id: "dark-denim",
    name: "Dark rinse jeans",
    category: "Bottoms",
    subcategory: "Jeans",
    brand: "Weekday",
    colour: "Indigo",
    tags: ["Everyday", "Night out"],
    notes: "A darker wash for evenings.",
    image: image("photo-1543076447-215ad9ba6923"),
    addedAt: "2026-11-19T09:00:00.000Z",
  },
  {
    id: "linen-shorts",
    name: "Relaxed denim shorts",
    category: "Bottoms",
    subcategory: "Shorts",
    brand: "Arket",
    colour: "Washed blue",
    tags: ["Summer", "Holiday"],
    notes: "An easy warm-weather pair.",
    image: image("photo-1591195853828-11db59a44f6b"),
    addedAt: "2026-11-18T09:00:00.000Z",
  },
  {
    id: "trench-coat",
    name: "Classic trench coat",
    category: "Outerwear",
    subcategory: "Coat",
    brand: "& Other Stories",
    colour: "Warm beige",
    tags: ["Work", "Spring", "Smart casual"],
    notes: "The belt is removable.",
    image: image("photo-1539533018447-63fcce2678e3"),
    addedAt: "2026-11-21T09:00:00.000Z",
  },
  {
    id: "leather-jacket",
    name: "Leather moto jacket",
    category: "Outerwear",
    subcategory: "Jacket",
    brand: "AllSaints",
    colour: "Black",
    tags: ["Night out", "Autumn"],
    notes: "Soft leather, slightly cropped.",
    image: image("photo-1551028719-00167b16eac5"),
    addedAt: "2026-11-17T09:00:00.000Z",
  },
  {
    id: "wool-coat",
    name: "Longline wool coat",
    category: "Outerwear",
    subcategory: "Coat",
    brand: "Massimo Dutti",
    colour: "Powder blue",
    tags: ["Winter", "Smart"],
    notes: "A warm layer for colder mornings.",
    image: image("photo-1539109136881-3be0616acf4b"),
    addedAt: "2026-11-15T09:00:00.000Z",
  },
  {
    id: "white-trainers",
    name: "Leather court trainers",
    category: "Shoes",
    subcategory: "Trainers",
    brand: "Veja",
    colour: "White",
    tags: ["Everyday", "Casual"],
    notes: "Worn in, still looking good.",
    image: image("photo-1608231387042-66d1773070a5"),
    addedAt: "2026-11-24T09:00:00.000Z",
  },
  {
    id: "red-sneakers",
    name: "Running trainers",
    category: "Shoes",
    subcategory: "Trainers",
    brand: "New Balance",
    colour: "Muted red",
    tags: ["Gym", "Everyday"],
    notes: "Mostly for long walks and errands.",
    image: image("photo-1600185365483-26d7a4cc7519"),
    addedAt: "2026-11-13T09:00:00.000Z",
  },
  {
    id: "black-loafers",
    name: "Leather ankle boots",
    category: "Shoes",
    subcategory: "Boots",
    brand: "G.H. Bass",
    colour: "Black",
    tags: ["Work", "Smart"],
    notes: "A sturdy pair for colder days.",
    image: image("photo-1608256246200-53e635b5b65f"),
    addedAt: "2026-11-12T09:00:00.000Z",
  },
  {
    id: "canvas-tote",
    name: "Woven shoulder bag",
    category: "Accessories",
    subcategory: "Bag",
    brand: "Baggu",
    colour: "Natural straw",
    tags: ["Everyday", "Casual"],
    notes: "A textured bag for lighter days.",
    image: image("photo-1590874103328-eac38a683ce7"),
    addedAt: "2026-11-16T09:00:00.000Z",
  },
  {
    id: "wool-scarf",
    name: "Ribbed wool scarf",
    category: "Accessories",
    subcategory: "Scarf",
    brand: "Arket",
    colour: "Rust",
    tags: ["Winter", "Colour"],
    notes: "Adds a little warmth and colour.",
    image: image("photo-1609803384069-19f3e5a70e75"),
    addedAt: "2026-11-11T09:00:00.000Z",
  },
  {
    id: "everyday-cap",
    name: "Cotton baseball cap",
    category: "Accessories",
    subcategory: "Cap",
    brand: "New Era",
    colour: "White",
    tags: ["Casual", "Summer"],
    notes: "A simple finish on sunny days.",
    image: image("photo-1588850561407-ed78c282e89b"),
    addedAt: "2026-11-10T09:00:00.000Z",
  },
  {
    id: "silver-watch",
    name: "Minimal steel watch",
    category: "Accessories",
    subcategory: "Watch",
    brand: "Uniform Wares",
    colour: "Silver",
    tags: ["Work", "Smart"],
    notes: "A clean everyday piece.",
    image: image("photo-1523170335258-f5ed11844a49"),
    addedAt: "2026-11-08T09:00:00.000Z",
  },
];

export const outfitTags = [
  "Casual",
  "Work",
  "Smart",
  "Smart casual",
  "Weekend",
  "Summer",
  "Winter",
  "Night out",
  "Travel",
];

export const previewReferenceTime = Date.parse("2026-11-28T20:00:00.000Z");

export const outfits: Outfit[] = [
  {
    id: "sunday-in-the-city",
    name: "Sunday in the city",
    description: "An easy uniform for slow mornings and long walks.",
    itemIds: ["ivory-tee", "straight-jeans", "white-trainers", "canvas-tote"],
    tags: ["Casual", "Weekend"],
    favourite: true,
    wears: 18,
    lastWorn: "2026-11-26T10:00:00.000Z",
    createdAt: "2026-10-12T10:00:00.000Z",
  },
  {
    id: "soft-structure",
    name: "Soft structure",
    description: "Relaxed tailoring with a familiar layer underneath.",
    itemIds: ["blue-oxford", "black-trousers", "trench-coat", "black-loafers"],
    tags: ["Work", "Smart"],
    favourite: true,
    wears: 11,
    lastWorn: "2026-11-24T08:30:00.000Z",
    createdAt: "2026-10-18T10:00:00.000Z",
  },
  {
    id: "first-cold-day",
    name: "First cold day",
    description: "A warm knit, a long coat, and nowhere in a hurry.",
    itemIds: ["oat-knit", "dark-denim", "wool-coat", "red-sneakers", "wool-scarf"],
    tags: ["Winter", "Casual"],
    favourite: false,
    wears: 3,
    lastWorn: "2026-11-20T09:15:00.000Z",
    createdAt: "2026-10-27T10:00:00.000Z",
  },
  {
    id: "after-hours",
    name: "After hours",
    description: "A little sharper, without feeling too dressed up.",
    itemIds: ["black-turtleneck", "black-trousers", "leather-jacket", "black-loafers"],
    tags: ["Night out", "Smart"],
    favourite: true,
    wears: 7,
    lastWorn: "2026-11-15T19:00:00.000Z",
    createdAt: "2026-10-30T10:00:00.000Z",
  },
  {
    id: "weekend-uniform",
    name: "Weekend uniform",
    description: "The pieces that always make it out the door.",
    itemIds: ["ivory-tee", "dark-denim", "leather-jacket", "white-trainers", "everyday-cap"],
    tags: ["Casual", "Weekend"],
    favourite: false,
    wears: 24,
    lastWorn: "2026-11-27T11:00:00.000Z",
    createdAt: "2026-09-22T10:00:00.000Z",
  },
  {
    id: "quietly-put-together",
    name: "Quietly put together",
    description: "Easy layers for a day with a few plans in it.",
    itemIds: ["blue-oxford", "straight-jeans", "trench-coat", "black-loafers", "silver-watch"],
    tags: ["Work", "Smart casual"],
    favourite: false,
    wears: 5,
    lastWorn: "2026-10-29T08:45:00.000Z",
    createdAt: "2026-11-02T10:00:00.000Z",
  },
  {
    id: "warm-weather-edit",
    name: "Warm weather edit",
    description: "A light combination for the first properly sunny day.",
    itemIds: ["ivory-tee", "linen-shorts", "white-trainers", "canvas-tote"],
    tags: ["Summer", "Travel"],
    favourite: false,
    wears: 0,
    lastWorn: null,
    createdAt: "2026-11-06T10:00:00.000Z",
  },
  {
    id: "coffee-and-a-book",
    name: "Coffee and a book",
    description: "Comfortable, layered, and ready for an unplanned detour.",
    itemIds: ["oat-knit", "black-trousers", "white-trainers", "wool-scarf"],
    tags: ["Weekend", "Winter"],
    favourite: true,
    wears: 2,
    lastWorn: "2026-11-10T10:30:00.000Z",
    createdAt: "2026-11-09T10:00:00.000Z",
  },
];

export function getClothingItem(id: string) {
  return clothingItems.find((item) => item.id === id);
}

export function getOutfit(id: string) {
  return outfits.find((outfit) => outfit.id === id);
}

export function getOutfitsForItem(itemId: string) {
  return outfits.filter((outfit) => outfit.itemIds.includes(itemId));
}

export function getItemsForOutfit(outfit: Outfit) {
  return outfit.itemIds
    .map(getClothingItem)
    .filter((item): item is ClothingItem => item !== undefined);
}
