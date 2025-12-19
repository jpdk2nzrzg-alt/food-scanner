import { View, Text, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassView } from '@/components/ui/GlassView';
import { LinearGradient } from 'expo-linear-gradient';
import { AnimatedScore } from '@/components/ui/AnimatedScore';
import { usePreferences } from '@/hooks/usePreferences';
import { Product } from '@/services/api';
import { toggleFavorite } from '@/services/storage';
import { useState } from 'react';


export default function ResultsScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { preferences } = usePreferences();
    const [isFavorite, setIsFavorite] = useState(false);

    const handleToggleFavorite = async () => {
        if (!params.id) return;
        const newStatus = !isFavorite;
        await toggleFavorite(parseInt(params.id as string), newStatus);
        setIsFavorite(newStatus);
    };


    // Use passed data or fallback to a default mock for design testing
    const analysis: Product = params.data
        ? JSON.parse(params.data as string)
        : {
            name: 'Sample Product',
            brand: 'Health Brand',
            score: 85,
            harmful: [],
            allergens: [],
            beneficial: [{ name: 'Vitamin C', reason: 'Immune support' }],
            ingredients_text: '',
            image_url: ''
        };

    const isMatchWithPreferences = () => {
        if (preferences.vegan && analysis.ingredients_text.toLowerCase().includes('milk')) return false;
        if (preferences.glutenFree && analysis.ingredients_text.toLowerCase().includes('wheat')) return false;
        if (preferences.nutAllergy && analysis.ingredients_text.toLowerCase().includes('peanut')) return false;
        return true;
    };

    const match = isMatchWithPreferences();
    return (
        <View className="flex-1 bg-[#0D0D0D]">
            <LinearGradient
                colors={['#0D0D0D', '#1A1A1A']}
                className="absolute inset-0"
            />
            <SafeAreaView className="flex-1">
                <View className="px-6 py-4 flex-row items-center justify-between">
                    <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center bg-white/10 rounded-full">
                        <Ionicons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>
                    <Text className="text-white text-lg font-bold font-sans tracking-wide">Analysis Results</Text>
                    <TouchableOpacity
                        onPress={handleToggleFavorite}
                        className={`w-10 h-10 items-center justify-center rounded-full ${isFavorite ? 'bg-red-500/20' : 'bg-white/10'}`}
                    >
                        <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={24} color={isFavorite ? "#FF4B4B" : "white"} />
                    </TouchableOpacity>
                </View>

                <ScrollView className="flex-1 p-6" showsVerticalScrollIndicator={false}>
                    {/* Score Card */}
                    <GlassView intensity={20} className="p-8 rounded-[32px] items-center mb-8 bg-white/5">
                        <View className="items-center w-full">
                            <AnimatedScore score={analysis.score} size={160} />

                            <Text className="text-white text-3xl font-bold mt-6 text-center font-sans">{analysis.name}</Text>
                            <Text className="text-white/50 text-lg text-center font-sans mb-4">{analysis.brand}</Text>

                            {!match && (
                                <View className="bg-red-500/20 border border-red-500/40 px-4 py-2 rounded-full mb-4">
                                    <Text className="text-red-400 font-bold text-sm">⚠️ Mismatch with your preferences</Text>
                                </View>
                            )}

                            <Text className="text-zinc-300 text-center font-sans leading-6">
                                {analysis.score >= 80
                                    ? 'Excellent health choice! High quality ingredients.'
                                    : analysis.score >= 50
                                        ? 'Moderate health impact. Contains some processed ingredients.'
                                        : 'Caution: High in processed additives and potential health concerns.'}
                            </Text>
                        </View>
                    </GlassView>
                    {/* Nutrition Snapshot */}
                    {analysis.nutrition_stats && Object.keys(analysis.nutrition_stats).length > 0 && (
                        <View className="flex-row justify-between mb-8 space-x-3">
                            {analysis.nutrition_stats.calories && (
                                <GlassView intensity={10} className="flex-1 p-4 rounded-3xl items-center bg-white/5 border border-white/5">
                                    <Text className="text-gray-500 text-[10px] uppercase font-bold mb-1">Calories</Text>
                                    <Text className="text-white text-xl font-black">{analysis.nutrition_stats.calories}</Text>
                                </GlassView>
                            )}
                            {analysis.nutrition_stats.sugar && (
                                <GlassView intensity={10} className="flex-1 p-4 rounded-3xl items-center bg-white/5 border border-white/5">
                                    <Text className="text-gray-500 text-[10px] uppercase font-bold mb-1">Sugar</Text>
                                    <Text className="text-white text-xl font-black">{analysis.nutrition_stats.sugar}</Text>
                                </GlassView>
                            )}
                            {analysis.nutrition_stats.protein && (
                                <GlassView intensity={10} className="flex-1 p-4 rounded-3xl items-center bg-white/5 border border-white/5">
                                    <Text className="text-gray-500 text-[10px] uppercase font-bold mb-1">Protein</Text>
                                    <Text className="text-white text-xl font-black">{analysis.nutrition_stats.protein}</Text>
                                </GlassView>
                            )}
                        </View>
                    )}

                    {/* Harmful */}
                    <View className="mb-6">
                        <Text className="text-neon-red font-bold mb-4 uppercase tracking-[2px] text-xs">Harmful Ingredients</Text>
                        {analysis.harmful.map((item, index) => (
                            <GlassView key={index} intensity={10} className="p-5 rounded-2xl mb-3 border-l-4 border-l-neon-red bg-neon-red/5">
                                <Text className="text-white font-bold text-lg font-sans">{item.name}</Text>
                                <Text className="text-white/70 text-sm mt-1 font-sans">{item.reason}</Text>
                            </GlassView>
                        ))}
                    </View>

                    {/* Allergens */}
                    <View className="mb-6">
                        <Text className="text-neon-yellow font-bold mb-4 uppercase tracking-[2px] text-xs">Allergens</Text>
                        {analysis.allergens.map((item, index) => (
                            <GlassView key={index} intensity={10} className="p-5 rounded-2xl mb-3 border-l-4 border-l-neon-yellow bg-neon-yellow/5">
                                <Text className="text-white font-bold text-lg font-sans">{item.name}</Text>
                                <Text className="text-white/70 text-sm mt-1 font-sans">{item.reason}</Text>
                            </GlassView>
                        ))}
                    </View>

                    {/* Beneficial */}
                    <View className="mb-8">
                        <Text className="text-neon-green font-bold mb-4 uppercase tracking-[2px] text-xs">Beneficial Ingredients</Text>
                        {analysis.beneficial.map((item, index) => (
                            <GlassView key={index} intensity={10} className="p-5 rounded-2xl mb-3 border-l-4 border-l-neon-green bg-neon-green/5">
                                <Text className="text-white font-bold text-lg font-sans">{item.name}</Text>
                                <Text className="text-white/70 text-sm mt-1 font-sans">{item.reason}</Text>
                            </GlassView>
                        ))}
                    </View>

                    <TouchableOpacity onPress={() => router.dismissTo('/' as any)} className="mb-8">
                        <GlassView intensity={20} className="w-full py-4 rounded-full items-center justify-center border border-white/20 bg-white/5 active:bg-white/10">
                            <Text className="text-white font-bold text-lg font-sans tracking-widest">BACK TO HOME</Text>
                        </GlassView>
                    </TouchableOpacity>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
