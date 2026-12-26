// Mock USM campus data. Everything here is invented for the prototype.

export type MealType = "breakfast" | "lunch" | "dinner";

export interface Eatery {
  id: string;
  name: string;
  area: string;
  open: number; // hour, 24h
  close: number; // hour, 24h (24 = midnight)
  distance: number; // metres from the library
}

export interface Dish {
  id: string;
  eateryId: string;
  name: string;
  type: MealType;
  price: number;
  kcal: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  halal: boolean;
  vegetarian: boolean;
  soldOut: boolean;
}

export interface Meal {
  id: string;
  date: string; // yyyy-mm-dd, local
  type: MealType;
  name: string;
  place: string;
  kcal: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  price: number;
}

export interface Student {
  id: string;
  name: string;
  username: string;
  school: string;
  score: number; // consistency, 0-100
  streak: number;
  badge: string;
}

export const EATERIES: Eatery[] = [
  { id: "bakti", name: "Bakti Cafe", area: "Desasiswa Bakti Permai", open: 7, close: 22, distance: 350 },
  { id: "aman", name: "Aman Damai Cafe", area: "Desasiswa Aman Damai", open: 7, close: 23, distance: 600 },
  { id: "rst", name: "RST Cafe", area: "Desasiswa Restu Saujana Tekun", open: 8, close: 21, distance: 850 },
  { id: "tekun", name: "Desasiswa Tekun Stall", area: "Tekun night food court", open: 17, close: 24, distance: 900 },
  { id: "subaidah", name: "Subaidah Nasi Kandar", area: "Sungai Dua gate", open: 6, close: 24, distance: 1100 },
  { id: "fajar", name: "Fajar Harapan Cafe", area: "Desasiswa Fajar Harapan", open: 7, close: 20, distance: 1200 },
  { id: "veg", name: "Indah Kembara Veg Corner", area: "Desasiswa Indah Kembara", open: 11, close: 15, distance: 450 },
];

type Row = [string, string, string, MealType, number, number, number, number, number, number, boolean, boolean];

const ROWS: Row[] = [
  ["nasi-campur", "bakti", "Nasi Campur with Ayam Bakar & Telur", "lunch", 7.5, 640, 42, 68, 20, 4, true, false],
  ["nasi-lemak", "bakti", "Nasi Lemak Telur Mata", "breakfast", 3.5, 420, 14, 52, 17, 3, true, false],
  ["roti-telur", "bakti", "Roti Telur with Dhal", "breakfast", 3.0, 380, 16, 44, 14, 5, true, true],
  ["ayam-penyet", "aman", "Ayam Penyet Set", "dinner", 8.5, 720, 45, 70, 27, 4, true, false],
  ["tempeh-rice", "aman", "Tempeh Goreng & Sayur Rice", "lunch", 5.0, 520, 24, 66, 16, 9, true, true],
  ["mee-goreng", "aman", "Mee Goreng Mamak", "dinner", 5.5, 610, 18, 82, 22, 4, true, false],
  ["chicken-chop", "rst", "Grilled Chicken Chop", "dinner", 10.9, 680, 48, 45, 30, 3, true, false],
  ["nasi-ayam", "rst", "Nasi Ayam (Chicken Rice)", "lunch", 6.5, 590, 32, 75, 16, 2, true, false],
  ["egg-fried-rice", "rst", "Egg Fried Rice", "lunch", 5.0, 540, 17, 78, 17, 2, true, true],
  ["telur-rebus", "tekun", "Telur Rebus (3 boiled eggs)", "breakfast", 3.0, 210, 19, 2, 14, 0, true, true],
  ["tauhu-soya", "tekun", "Tauhu Bakar with Soya Milk", "dinner", 4.5, 310, 22, 24, 13, 4, true, true],
  ["nasi-goreng", "tekun", "Nasi Goreng Kampung Ayam", "dinner", 6.0, 620, 26, 80, 20, 3, true, false],
  ["nasi-kandar", "subaidah", "Nasi Kandar Ayam Madu", "lunch", 9.5, 780, 38, 88, 28, 3, true, false],
  ["roti-canai", "subaidah", "Roti Canai Kosong (2 pcs)", "breakfast", 2.4, 600, 12, 80, 24, 3, true, true],
  ["yong-tau-foo", "fajar", "Yong Tau Foo Soup (8 pcs)", "lunch", 7.0, 380, 28, 30, 14, 6, true, false],
  ["shawarma", "fajar", "Chicken Shawarma Wrap", "lunch", 7.9, 510, 34, 48, 18, 4, true, false],
  ["ayam-bakar-rice", "aman", "Ayam Bakar Rice", "lunch", 7.0, 610, 40, 66, 18, 3, true, false],
  ["telur-ikan-bilis", "bakti", "Telur Mata + Ikan Bilis", "breakfast", 3.5, 330, 21, 20, 18, 1, true, false],
  ["soy-milk", "tekun", "Soy Milk (unsweetened, 350 ml)", "breakfast", 2.0, 120, 10, 8, 6, 1, true, true],
  ["economy-rice", "fajar", "Economy Rice with 2 Eggs & Chicken", "lunch", 6.5, 650, 39, 70, 22, 3, true, false],
  ["veg-mixed-rice", "veg", "Vegetarian Mixed Rice (3 dishes)", "lunch", 5.5, 480, 15, 72, 13, 10, false, true],
  ["mock-meat-noodle", "veg", "Mock Meat Curry Noodle", "lunch", 6.0, 530, 21, 64, 20, 6, false, true],
];

export const DISHES: Dish[] = ROWS.map(
  ([id, eateryId, name, type, price, kcal, protein, carbs, fats, fiber, halal, vegetarian]) => ({
    id, eateryId, name, type, price, kcal, protein, carbs, fats, fiber, halal, vegetarian, soldOut: false,
  }),
);

/** Foods that are not on a campus menu but students type often. */
export const GENERIC_FOODS = [
  { name: "Milo Kosong + 2 half-boiled eggs", kcal: 290, protein: 17, carbs: 24, fats: 13, price: 4.0 },
  { name: "Whey protein shake", kcal: 130, protein: 24, carbs: 4, fats: 2, price: 3.5 },
  { name: "Banana & peanut butter toast", kcal: 340, protein: 11, carbs: 46, fats: 13, price: 3.0 },
  { name: "Maggi Kari with egg", kcal: 460, protein: 15, carbs: 58, fats: 19, price: 3.5 },
  { name: "Greek yogurt cup", kcal: 150, protein: 14, carbs: 9, fats: 6, price: 5.5 },
  { name: "Canned tuna sandwich", kcal: 360, protein: 27, carbs: 38, fats: 10, price: 4.5 },
];

export const STUDENTS: Student[] = [
  { id: "s1", name: "Nur Aisyah Rahman", username: "aisyah.r", school: "Pharmaceutical Sciences", score: 96, streak: 31, badge: "150G CLUB" },
  { id: "s2", name: "Wei Jie Tan", username: "weijie_t", school: "Computer Sciences", score: 93, streak: 24, badge: "120G CLUB" },
  { id: "s3", name: "Kavin Raj", username: "kavinraj", school: "Mechanical Engineering", score: 90, streak: 19, badge: "120G CLUB" },
  { id: "s4", name: "Siti Hajar Zulkifli", username: "sitihajar", school: "Biological Sciences", score: 88, streak: 15, badge: "100G CLUB" },
  { id: "s5", name: "Daniel Lim", username: "danlim", school: "Management", score: 84, streak: 11, badge: "100G CLUB" },
  { id: "s6", name: "Farah Nabila", username: "farah.nab", school: "Communication", score: 81, streak: 9, badge: "100G CLUB" },
  { id: "s7", name: "Arjun Menon", username: "arjun_m", school: "Physics", score: 78, streak: 7, badge: "80G CLUB" },
  { id: "s8", name: "Mei Ling Ooi", username: "meiling", school: "Housing, Building & Planning", score: 74, streak: 6, badge: "80G CLUB" },
  { id: "s9", name: "Hakim Azman", username: "hakim.az", school: "Chemical Sciences", score: 69, streak: 4, badge: "80G CLUB" },
  { id: "s10", name: "Priya Nair", username: "priya_n", school: "Mathematical Sciences", score: 63, streak: 3, badge: "60G CLUB" },
  { id: "s11", name: "Jun Hao Lee", username: "junhao", school: "Industrial Technology", score: 58, streak: 2, badge: "60G CLUB" },
  { id: "s12", name: "Amirah Sofea", username: "amirah.s", school: "Humanities", score: 52, streak: 1, badge: "60G CLUB" },
];

export const DEFAULT_FRIENDS = ["s2", "s4", "s7", "s10"];

export function isoDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

export function lastSevenDays(today: string): string[] {
  return [-6, -5, -4, -3, -2, -1, 0].map((n) => addDays(today, n));
}

export function eateryName(id: string): string {
  return EATERIES.find((e) => e.id === id)?.name ?? "Campus stall";
}

export function isOpen(e: Eatery, hour: number): boolean {
  return hour >= e.open && hour < e.close;
}

export function hourLabel(h: number): string {
  if (h === 24 || h === 0) return "12 AM";
  if (h === 12) return "12 PM";
  return h < 12 ? `${h} AM` : `${h - 12} PM`;
}

export function mealFromDish(d: Dish, date: string, id: string, type: MealType = d.type): Meal {
  return {
    id, date, type, name: d.name, place: eateryName(d.eateryId),
    kcal: d.kcal, protein: d.protein, carbs: d.carbs, fats: d.fats, fiber: d.fiber, price: d.price,
  };
}

const WEEK_PLAN: string[][] = [
  ["nasi-lemak", "nasi-ayam", "ayam-penyet"],
  ["roti-telur", "nasi-campur", "mee-goreng"],
  ["telur-rebus", "tempeh-rice", "nasi-kandar"],
  ["roti-canai", "egg-fried-rice", "mee-goreng"],
  ["nasi-lemak", "chicken-chop", "yong-tau-foo"],
  ["roti-telur", "shawarma", "nasi-goreng"],
  ["telur-rebus", "nasi-ayam"],
];
const SLOTS: MealType[] = ["breakfast", "lunch", "dinner"];

/** A week of logged meals ending today (today has breakfast and lunch only). */
export function seedMeals(today: string): Meal[] {
  const days = lastSevenDays(today);
  const out: Meal[] = [];
  WEEK_PLAN.forEach((ids, i) => {
    const date = days[i];
    if (!date) return;
    ids.forEach((dishId, j) => {
      const dish = DISHES.find((d) => d.id === dishId);
      const type = SLOTS[j];
      if (dish && type) out.push(mealFromDish(dish, date, `seed-${i}-${j}`, type));
    });
  });
  return out;
}
