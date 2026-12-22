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

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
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
    image_url: "/dishes/shiro.jpg",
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
    image_url: "/dishes/berbere.jpg",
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
    image_url: "/dishes/lentil.jpg",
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
    image_url: "/dishes/enjera.jpg",
    ingredients: [
      "2 cups brown or ivory teff flour",
      "2.5 cups filtered water",
      "1/4 cup starter (ersho)",
    ],
  },

  {
    id: "fallback-5",
    title: "Dinich Wat (Spiced Potato Stew)",
    category: "Fasting / Tsom",
    prep_time: "35 mins • Simmer",
    spice_level: "Medium",
    summary:
      "Tender potato cubes simmered in a rich red onion, berbere, and fresh garlic sauce.",
    instructions:
      "Sauté finely chopped red onions in vegetable oil until golden brown. Stir in minced garlic, grated ginger, and berbere, cooking for 2 minutes with a splash of water. Add peeled, cubed potatoes and enough warm water to cover, then simmer gently until potatoes are fork-tender and the sauce thickens.",
    image_url: "/dishes/dinch.jpg",
    ingredients: [
      "4 medium potatoes, peeled and cubed",
      "2 red onions, finely chopped",
      "2 tbsp berbere",
      "3 cloves garlic, minced",
      "1 tbsp grated fresh ginger",
      "2.5 cups warm water",
    ],
  },
  {
    id: "fallback-6",
    title: "Alicha Kik (Turmeric Split Pea Stew)",
    category: "Fasting / Tsom",
    prep_time: "40 mins • Simmer",
    spice_level: "Mild & Aromatic",
    summary:
      "Comforting yellow split peas slow-cooked with sweet onions, turmeric, garlic, and ginger.",
    instructions:
      "Simmer rinsed yellow split peas in water until just tender, then drain excess liquid. In a separate pot, sweat diced red onions, garlic, and ginger in oil until soft. Stir in ground turmeric, add the cooked split peas and a little water, and simmer gently for 15 minutes until creamy.",
    image_url: "/dishes/alicha-kik.jpg",
    ingredients: [
      "1.5 cups yellow split peas",
      "2 medium red onions, diced",
      "1 tsp ground turmeric",
      "3 cloves garlic, minced",
      "1 tbsp fresh ginger, grated",
      "1 green chili, whole or sliced",
    ],
  },
  {
    id: "fallback-7",
    title: "Traditional Doro Wat",
    category: "Stews",
    prep_time: "2 hrs • Slow Simmer",
    spice_level: "Rich & Spicy",
    summary:
      "Celebratory slow-simmered chicken stew infused with caramelized onions, berbere, niter kibbeh, and boiled eggs.",
    instructions:
      "Slowly cook finely minced red onions in a dry heavy pot until deeply caramelized, adding niter kibbeh and berbere in stages. Stir in garlic, ginger, and korarima, then add lemon-washed chicken pieces and a little warm water. Simmer gently until tender and finish with scored hard-boiled eggs.",
    image_url: "/dishes/doro-wat.jpg",
    ingredients: [
      "1 whole chicken, cut into 12 pieces",
      "4 large red onions, finely minced",
      "3 tbsp berbere",
      "3 tbsp niter kibbeh",
      "4 hard-boiled eggs, peeled",
      "1 tbsp garlic & ginger paste",
    ],
  },
  {
    id: "fallback-11",
    title: "Rosemary & Berbere Tibs",
    category: "Stews",
    prep_time: "20 mins • High Heat",
    spice_level: "Warm & Savory",
    summary:
      "Tender beef cubes seared over high heat with caramelized red onions, fresh rosemary, green chili, and niter kibbeh.",
    instructions:
      "Heat a heavy skillet until smoking and sear seasoned beef cubes in batches so they brown cleanly without steaming. Toss in sliced red onions, minced garlic, fresh rosemary sprigs, and a spoonful of berbere. Finish with niter kibbeh and sliced green chili, serving immediately while sizzling.",
    image_url: "/dishes/tibs.jpg",
    ingredients: [
      "500g cubed beef tenderloin or sirloin",
      "1 large red onion, sliced",
      "2 sprigs fresh rosemary",
      "1 tbsp berbere",
      "1 green chili (karia), sliced",
      "1 tbsp niter kibbeh",
    ],
  },
  {
    id: "fallback-8",
    title: "Ambasha (Spiced Ceremonial Bread)",
    category: "Breads",
    prep_time: "1 hr 30 mins • Bake",
    spice_level: "Mild & Sweet",
    summary:
      "Fragrant, wheel-scored Ethiopian flatbread subtly spiced with ground korarima, fenugreek, and honey.",
    instructions:
      "Mix flour, instant yeast, warm water, oil, sugar or honey, and ground korarima into a soft, elastic dough. Let rise until doubled, shape into a flat round disc, and score traditional radial spoke patterns on top. Bake at 190°C for 25–30 minutes until golden brown.",
    image_url: "/dishes/ambasha.jpg",
    ingredients: [
      "3 cups all-purpose or wheat flour",
      "1 tsp ground korarima",
      "1 tbsp instant yeast",
      "2 tbsp honey or sugar",
      "3 tbsp vegetable oil",
      "1 cup warm water",
    ],
  },
  {
    id: "fallback-9",
    title: "Diffo Dabo (Traditional Hearth Bread)",
    category: "Breads",
    prep_time: "2 hrs • Rise & Bake",
    spice_level: "Mild & Earthy",
    summary:
      "Thick, crusty artisan loaf seasoned with black cumin (tikur azmud) and coriander.",
    instructions:
      "Combine wheat flour, yeast, warm water, salt, oil, and lightly toasted black cumin seeds into a smooth dough. Knead well, cover, and allow to rise until doubled. Transfer to a greased baking pan (traditionally lined with enset or banana leaves) and bake until deeply golden and hollow-sounding.",
    image_url: "/dishes/difo-dabo.jpg",
    ingredients: [
      "4 cups wheat flour",
      "1 tbsp instant yeast",
      "1 tsp black cumin seeds (tikur azmud)",
      "1/2 tsp ground coriander",
      "2 tbsp oil",
      "1.5 cups warm water",
    ],
  },
];

function filterLocalNotes(
  category?: string,
  searchQuery?: string,
): CulinaryNote[] {
  return FALLBACK_NOTES.filter((item) => {
    const matchesCat =
      !category ||
      category === "All" ||
      item.category.toLowerCase() === category.toLowerCase();
    const q = (searchQuery || "").trim().toLowerCase();
    const matchesQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });
}

export async function fetchDecoyCulinaryNotes(
  category?: string,
  searchQuery?: string,
): Promise<CulinaryNote[]> {
  if (!decoySupabase) {
    return filterLocalNotes(category, searchQuery);
  }

  let query = decoySupabase
    .from("culinary_notes")
    .select(
      "id, title, category, prep_time, spice_level, summary, instructions, image_url, ingredients",
    )
    .order("title", { ascending: true });

  if (category && category !== "All") {
    query = query.ilike("category", category);
  }

  if (searchQuery && searchQuery.trim().length > 0) {
    const safeTerm = searchQuery.trim().replace(/[%_]/g, "");
    query = query.or(`title.ilike.%${safeTerm}%,summary.ilike.%${safeTerm}%`);
  }

  const { data, error } = await query;

  if (error || !data || data.length === 0) {
    return filterLocalNotes(category, searchQuery);
  }

  return data as CulinaryNote[];
}

export async function fetchDecoyRecipeById(
  slugOrId: string,
): Promise<CulinaryNote | null> {
  const targetSlug = slugifyTitle(slugOrId);

  // 1. Check Supabase rows by matching slugified title (or exact id)
  if (decoySupabase) {
    const { data, error } = await decoySupabase
      .from("culinary_notes")
      .select(
        "id, title, category, prep_time, spice_level, summary, instructions, image_url, ingredients",
      );

    if (!error && data && data.length > 0) {
      const match = (data as CulinaryNote[]).find(
        (row) => row.id === slugOrId || slugifyTitle(row.title) === targetSlug,
      );
      if (match) return match;
    }
  }

  // 2. Fallback match by slug or id
  return (
    FALLBACK_NOTES.find(
      (item) => item.id === slugOrId || slugifyTitle(item.title) === targetSlug,
    ) || null
  );
}
