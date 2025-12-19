export interface Product {
    name: string;
    brand: string;
    ingredients_text: string;
    image_url: string;
    score: number;
    harmful: Array<{ name: string; reason: string }>;
    allergens: Array<{ name: string; reason: string }>;
    beneficial: Array<{ name: string; reason: string }>;
    nutrition_stats?: {
        calories?: string;
        sugar?: string;
        protein?: string;
    };
}


const OPEN_FOOD_FACTS_URL = 'https://world.openfoodfacts.org/api/v2/product';

// Comprehensive lists for analysis
const HARMFUL_LIST = [
    { pattern: /high fructose corn syrup|hfcs/i, name: 'High Fructose Corn Syrup', reason: 'Linked to obesity and metabolic issues' },
    { pattern: /palm oil/i, name: 'Palm Oil', reason: 'High in saturated fats; environmental concerns' },
    { pattern: /red 40|allura red|e129/i, name: 'Red 40', reason: 'Artificial coloring linked to hyperactivity' },
    { pattern: /aspartame|sucralose|saccharin/i, name: 'Artificial Sweetener', reason: 'Synthetic sugar substitute' },
    { pattern: /titanium dioxide|e171/i, name: 'Titanium Dioxide', reason: 'Banned in EU as a potential carcinogen' },
    { pattern: /sodium nitrate|sodium nitrite/i, name: 'Nitrates', reason: 'Processed meat preservative linked to health risks' },
    { pattern: /msg|monosodium glutamate/i, name: 'MSG', reason: 'Flavor enhancer that may cause sensitivities' },
];

const ALLERGEN_LIST = [
    { pattern: /milk|dairy|lactose|whey|casein/i, name: 'Dairy', reason: 'Common allergen' },
    { pattern: /peanuts|peanut/i, name: 'Peanuts', reason: 'Strong allergen' },
    { pattern: /soy|soya|lecithin/i, name: 'Soy', reason: 'Common allergen' },
    { pattern: /wheat|gluten|barley|rye/i, name: 'Gluten/Wheat', reason: 'Common allergen' },
    { pattern: /tree nuts|almond|walnut|cashew/i, name: 'Tree Nuts', reason: 'Common allergen' },
    { pattern: /egg|eggs|albumin/i, name: 'Eggs', reason: 'Common allergen' },
];

const BENEFICIAL_LIST = [
    { pattern: /whole grain|oats|quinoa|brown rice/i, name: 'Whole Grains', reason: 'High in natural fiber and nutrients' },
    { pattern: /almond|walnut|chia|flax/i, name: 'Healthy Fats', reason: 'Contains Omega fatty acids' },
    { pattern: /vitamin [a-z]|calcium|iron|zinc/i, name: 'Essential Nutrients', reason: 'Added or natural fortifiers' },
    { pattern: /kale|spinach|broccoli|carrot/i, name: 'Vegetables', reason: 'High in phytonutrients' },
];

export function analyzeIngredients(ingredientsText: string): Pick<Product, 'score' | 'harmful' | 'allergens' | 'beneficial' | 'nutrition_stats'> {
    // Safety guard for empty or invalid input
    if (!ingredientsText || typeof ingredientsText !== 'string') {
        return { score: 0, harmful: [], allergens: [], beneficial: [] };
    }

    const layers = ingredientsText.toLowerCase();

    const harmful = HARMFUL_LIST.filter(h => h.pattern.test(layers))
        .map(h => ({ name: h.name, reason: h.reason }));

    const allergens = ALLERGEN_LIST.filter(a => a.pattern.test(layers))
        .map(a => ({ name: a.name, reason: a.reason }));

    const beneficial = BENEFICIAL_LIST.filter(b => b.pattern.test(layers))
        .map(b => ({ name: b.name, reason: b.reason }));

    // Extract rudimentary nutrition stats if numeric patterns found
    const nutrition_stats: any = {};
    const calMatch = layers.match(/(\d+)\s*(kcal|calories)/i);
    if (calMatch) nutrition_stats.calories = calMatch[1];

    const sugarMatch = layers.match(/sugar[s]?\s*:?\s*(\d+[g]?)?/i);
    if (sugarMatch && sugarMatch[1]) nutrition_stats.sugar = sugarMatch[1];

    const proteinMatch = layers.match(/protein\s*:?\s*(\d+[g]?)?/i);
    if (proteinMatch && proteinMatch[1]) nutrition_stats.protein = proteinMatch[1];

    // Add generic fiber/protein if keywords found
    if (layers.includes('protein') && beneficial.length < 3) {
        beneficial.push({ name: 'Protein Source', reason: 'Supports muscle health' });
    }

    // Calculate score
    let score = 95;
    score -= harmful.length * 12;
    score -= (ingredientsText.length > 500) ? 5 : 0; // Length penalty for ultra-processed
    score = Math.max(0, Math.min(100, score));

    return { score, harmful, allergens, beneficial, nutrition_stats };
}

export async function fetchProductByBarcode(barcode: string): Promise<Product | null> {
    if (!barcode) return null;

    try {
        const response = await fetch(`${OPEN_FOOD_FACTS_URL}/${barcode}.json`);

        if (!response.ok) {
            console.error(`Fetch failed with status: ${response.status}`);
            return null;
        }

        const data = await response.json();

        if (data && data.status === 1 && data.product) {
            const p = data.product;
            const ingredientsText = p.ingredients_text || '';

            const analysis = analyzeIngredients(ingredientsText);

            return {
                name: p.product_name || 'Unknown Product',
                brand: p.brands || 'Unknown Brand',
                ingredients_text: ingredientsText,
                image_url: p.image_front_url || '',
                ...analysis
            };
        }
        return null;
    } catch (error) {
        console.error('Error fetching product:', error);
        return null;
    }
}

export async function searchProducts(query: string): Promise<Array<Pick<Product, 'name' | 'brand' | 'ingredients_text' | 'score' | 'image_url'>>> {
    if (!query || query.trim().length === 0) return [];

    try {
        const response = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=20`);

        if (!response.ok) {
            console.error(`Search failed with status: ${response.status}`);
            return [];
        }

        const data = await response.json();

        if (data && Array.isArray(data.products)) {
            return data.products.map((p: any) => ({
                name: p.product_name || 'Unknown Product',
                brand: p.brands || 'Unknown Brand',
                ingredients_text: p.ingredients_text || '',
                image_url: p.image_front_url || '',
                score: typeof p.nutriscore_score === 'number' ? p.nutriscore_score : 0,
                barcode: p.code || ''
            }));
        }
        return [];
    } catch (error) {
        console.error('Search error:', error);
        return [];
    }
}


