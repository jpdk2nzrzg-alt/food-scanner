import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useState } from 'react';
import { analyzeIngredients } from '@/services/api';
import { saveScan } from '@/services/storage';

export default function ManualEntryScreen() {
    const router = useRouter();
    const [text, setText] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const handleAnalyze = async () => {
        if (!text.trim() || text.length < 10) {
            alert('Please enter a valid list of ingredients.');
            return;
        }

        setIsAnalyzing(true);
        try {
            // Processing delay for UX
            await new Promise(resolve => setTimeout(resolve, 1000));

            const analysis = analyzeIngredients(text);
            const product = {
                name: "Manual Entry Analysis",
                brand: "User Input",
                ingredients_text: text,
                image_url: '',
                ...analysis
            };

            const id = await saveScan({
                barcode: 'manual-' + Date.now(),
                product_name: product.name,
                brand: product.brand,
                score: product.score,
                analysis_json: JSON.stringify(product)
            });

            router.push({
                pathname: '/results',
                params: {
                    data: JSON.stringify(product),
                    id: id?.toString()
                }
            });
        } catch (error) {
            console.error('Manual analysis error:', error);
            alert('Error analyzing text.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1 bg-[#0A0A0A]"
        >
            <SafeAreaView className="flex-1">
                <View className="px-6 py-4 flex-1">
                    {/* Header */}
                    <View className="flex-row items-center mb-6">
                        <TouchableOpacity onPress={() => router.back()} className="mr-4">
                            <IconSymbol name="chevron.left" size={24} color="#00E0FF" />
                        </TouchableOpacity>
                        <Text className="text-white text-2xl font-bold">Manual Entry</Text>
                    </View>

                    <Text className="text-gray-400 mb-6">
                        Paste the ingredient list from a website or product label below for a deep analysis.
                    </Text>

                    {/* Input Area */}
                    <View className="flex-1 bg-[#161616] rounded-3xl p-6 border border-white/5 mb-6">
                        <TextInput
                            className="flex-1 text-white text-lg leading-6"
                            placeholder="Water, Sugar, Enriched Flour, Cocoa, Soy Lecithin..."
                            placeholderTextColor="#333"
                            multiline
                            textAlignVertical="top"
                            value={text}
                            onChangeText={setText}
                            autoFocus
                        />
                    </View>

                    {/* Action Button */}
                    <TouchableOpacity
                        onPress={handleAnalyze}
                        disabled={isAnalyzing || text.length < 10}
                        className={`py-5 rounded-2xl items-center justify-center ${text.length >= 10 ? 'bg-[#00E0FF]' : 'bg-[#1A1A1A]'}`}
                    >
                        <Text className={`font-bold text-lg ${text.length >= 10 ? 'text-black' : 'text-gray-600'}`}>
                            {isAnalyzing ? 'ANALYZING...' : 'ANALYZE NOW'}
                        </Text>
                    </TouchableOpacity>
                </View>
                <View className="h-6" />
            </SafeAreaView>
        </KeyboardAvoidingView>
    );
}
