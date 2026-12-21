// src/lib/storage/decoyClient.ts
import { createClient } from "@supabase/supabase-js";

export interface CulinaryNote {
  id: string;
  title: string;
  category: string;
  prep_time: string;
  spice_level: string;
  summary: string;
  instructions: string;
  image_url: string;
  ingredients: string[];
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const decoySupabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: false, // Zero localStorage or cookie footprint
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      })
    : null;

const FALLBACK_NOTES: CulinaryNote[] = [
  {
    id: "fallback-1",
    title: "Traditional Shiro Wat",
    category: "Stews",
    prep_time: "30 mins • Simmer",
    spice_level: "Medium-Warm",
    summary:
      "Velvety roasted chickpea stew simmered with caramelized red onions, garlic, and berbere.",
    instructions:
      "Slowly cook finely minced red onions in a dry pot until moisture evaporates, then add oil, minced garlic, and berbere. Gradually whisk in roasted, seasoned shiro flour with warm water until smooth and thick. Simmer gently for 15 minutes until oil rises.",
    image_url: "https://unsplash.com",
    ingredients: [
      "1 cup roasted shiro flour",
      "2 red onions",
      "3 cloves garlic",
      "2 tbsp berbere",
      "3 cups warm water",
    ],
  },
  {
    id: "fallback-2",
    title: "Traditional Berbere Spice Blend",
    category: "Spices",
    prep_time: "25 mins • Dry Roast",
    spice_level: "Warm & Complex",
    summary:
      "Aromatic sun-dried chili blend balanced with korarima, fenugreek, cumin, and ginger.",
    instructions:
      "Toast whole cumin, coriander, fenugreek, and black peppercorns in a dry skillet over low heat until fragrant. Cool completely, then grind with dried red chilies, ground ginger, garlic powder, turmeric, and crushed korarima pods.",
    image_url: "https://unsplash.com",
    ingredients: [
      "1 cup dried red chilies",
      "2 tbsp fenugreek seeds",
      "1 tbsp korarima pods",
      "1 tbsp cumin seeds",
    ],
  },
  {
    id: "fallback-3",
    title: "Yemisir Wat (Fasting Red Lentils)",
    category: "Fasting / Tsom",
    prep_time: "35 mins • One-Pot",
    spice_level: "Medium",
    summary:
      "100% plant-based split red lentils slow-cooked in a rich berbere, tomato, and fresh ginger base.",
    instructions:
      "Sauté finely diced red onions in vegetable oil until deeply golden. Stir in tomato paste, grated ginger, garlic, and berbere. Add rinsed split red lentils and warm water, simmering covered for 20 minutes until tender.",
    image_url: "https://unsplash.com",
    ingredients: [
      "1.5 cups split red lentils",
      "2 red onions",
      "2 tbsp berbere",
      "1 tbsp tomato paste",
      "1 tbsp fresh ginger",
    ],
  },
  {
    id: "fallback-4",
    title: "Fermented Teff Injera",
    category: "Breads",
    prep_time: "3 Days • Ferment",
    spice_level: "Tangy & Mild",
    summary:
      "Traditional spongy sourdough flatbread made from 100% teff flour and water.",
    instructions:
      "Whisk teff flour with warm water into a smooth batter and cover loosely at room temperature for 2–3 days until bubbly. Pour off clear liquid on top, thin batter slightly, and swirl onto a hot clay mitad.",
    image_url: "https://unsplash.com",
    ingredients: [
      "2 cups brown or ivory teff flour",
      "2.5 cups filtered water",
      "1/4 cup starter (ersho)",
    ],
  },
];

export async function fetchDecoyCulinaryNotes(
  category?: string,
  searchQuery?: string,
): Promise<CulinaryNote[]> {
  if (!decoySupabase) {
    return FALLBACK_NOTES.filter((item) => {
      const matchesCat =
        !category || category === "All" || item.category === category;
      const q = (searchQuery || "").toLowerCase();
      const matchesQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }

  let query = decoySupabase
    .from("culinary_notes")
    .select(
      "id, title, category, prep_time, spice_level, summary, instructions, image_url, ingredients",
    )
    .order("title", { ascending: true });

  if (category && category !== "All") {
    query = query.eq("category", category);
  }

  if (searchQuery && searchQuery.trim().length > 0) {
    const safeTerm = searchQuery.trim().replace(/[%_]/g, "");
    query = query.or(`title.ilike.%${safeTerm}%,summary.ilike.%${safeTerm}%`);
  }

  const { data, error } = await query;
  if (error || !data) return FALLBACK_NOTES;
  return data as CulinaryNote[];
}
