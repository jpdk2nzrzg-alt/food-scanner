import { View, Text, TextInput, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useState } from 'react';
import { searchProducts, analyzeIngredients } from '@/services/api';
import { saveScan } from '@/services/storage';

export default function SearchScreen() {
    const router = useRouter();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const handleSearch = async () => {
        if (!query.trim()) return;
        setLoading(true);
        try {
            const data = await searchProducts(query);
            setResults(data);
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectProduct = async (product: any) => {
        setLoading(true);
        try {
            // Enforce full analysis before navigating
            const analysis = analyzeIngredients(product.ingredients_text);
            const fullProduct = { ...product, ...analysis };

            // Save to history
            const id = await saveScan({
                barcode: product.barcode || 'search-selection',
                product_name: product.name,
                brand: product.brand,
                score: fullProduct.score,
                analysis_json: JSON.stringify(fullProduct)
            });

            router.push({
                pathname: '/results',
                params: {
                    data: JSON.stringify(fullProduct),
                    id: id?.toString()
                }
            });
        } catch (error) {
            console.error('Error selecting product:', error);
            alert('Failed to process selection');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View className="flex-1 bg-[#0A0A0A]">
            <SafeAreaView className="flex-1">
                <View className="px-6 py-4">
                    {/* Header */}
                    <View className="flex-row items-center mb-6">
                        <TouchableOpacity onPress={() => router.back()} className="mr-4">
                            <IconSymbol name="chevron.left" size={24} color="#00E0FF" />
                        </TouchableOpacity>
                        <Text className="text-white text-2xl font-bold">Search Products</Text>
                    </View>

                    {/* Search Input */}
                    <View className="flex-row items-center bg-[#161616] rounded-2xl px-4 py-3 border border-white/5">
                        <IconSymbol name="magnifyingglass" size={20} color="#666" />
                        <TextInput
                            className="flex-1 ml-3 text-white text-base"
                            placeholder="Try 'Oat Milk' or 'Granola'..."
                            placeholderTextColor="#666"
                            value={query}
                            onChangeText={setQuery}
                            onSubmitEditing={handleSearch}
                            autoFocus
                        />
                        {loading ? (
                            <ActivityIndicator size="small" color="#00E0FF" />
                        ) : (
                            query.length > 0 && (
                                <TouchableOpacity onPress={() => { setQuery(''); setResults([]); }}>
                                    <IconSymbol name="xmark.circle.fill" size={20} color="#666" />
                                </TouchableOpacity>
                            )
                        )}
                    </View>
                </View>

                <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
                    {results.length === 0 && !loading && (
                        <View className="items-center justify-center py-20">
                            <IconSymbol name="basket" size={60} color="#1A1A1A" />
                            <Text className="text-gray-500 mt-4 text-center">
                                Find any product in our global database{"\n"}by name or brand.
                            </Text>
                        </View>
                    )}

                    {results.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            onPress={() => handleSelectProduct(item)}
                            className="bg-[#161616] rounded-2xl p-4 mb-4 border border-white/5 flex-row items-center"
                        >
                            <View className="w-12 h-12 bg-white/5 rounded-xl items-center justify-center mr-4">
                                <IconSymbol name="leaf.fill" size={20} color="#00E0FF" />
                            </View>
                            <View className="flex-1 pr-2">
                                <Text className="text-white font-semibold" numberOfLines={1}>{item.name}</Text>
                                <Text className="text-gray-500 text-xs">{item.brand}</Text>
                            </View>
                            <IconSymbol name="chevron.right" size={16} color="#333" />
                        </TouchableOpacity>
                    ))}
                    <View className="h-10" />
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
