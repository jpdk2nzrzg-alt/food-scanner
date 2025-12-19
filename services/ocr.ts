export async function extractTextFromImage(imageUri: string): Promise<string> {
    // In a production app, this would use a library like expo-vision-cloud or a cloud OCR API (Google Vision, AWS Textract)
    // For this demo, we'll simulate the OCR process with a delay and return common ingredient strings

    console.log('Extracting text from image:', imageUri);

    // Simulate network/processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Mock ingredient labels
    const mockLabels = [
        "Ingredients: Whole Grain Oats, Almonds, Cane Sugar, Palm Oil, Soy Lecithin, Natural Flavor, Sea Salt.",
        "Ingredients: Carbonated Water, High Fructose Corn Syrup, Caramel Color, Phosphoric Acid, Natural Flavors, Caffeine.",
        "Contains: Enriched Flour (wheat flour, niacin, reduced iron), Sugar, Vegetable Oil (soybean, palm), Cocoa, Red 40, Salt.",
        "Ingredients: Milk, Cream, Skim Milk, Sugar, Corn Syrup, Egg Yolks, Vanilla Extract."
    ];

    // Return a random mock label
    return mockLabels[Math.floor(Math.random() * mockLabels.length)];
}
