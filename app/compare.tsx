import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useState, useEffect } from 'react';
import { getScans, ScanRecord } from '@/services/storage';

export default function CompareScreen() {
    const router = useRouter();
    const [scans, setScans] = useState<ScanRecord[]>([]);
    const [selection, setSelection] = useState<{ p1: any | null, p2: any | null }>({ p1: null, p2: null });
    const [showPicker, setShowPicker] = useState<'p1' | 'p2' | null>(null);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        const data = await getScans();
        setScans(data);
    };

    const handleSelect = (scan: ScanRecord) => {
        const product = JSON.parse(scan.analysis_json);
        if (showPicker === 'p1') {
            setSelection(prev => ({ ...prev, p1: product }));
        } else {
            setSelection(prev => ({ ...prev, p2: product }));
        }
        setShowPicker(null);
    };

    const renderProductCard = (product: any, slot: 'p1' | 'p2') => {
        if (!product) {
            return (
                <TouchableOpacity
                    onPress={() => setShowPicker(slot)}
                    className="flex-1 bg-[#161616] aspect-[3/4] rounded-3xl items-center justify-center border border-dashed border-white/20"
                >
                    <IconSymbol name="plus.circle" size={32} color="#333" />
                    <Text className="text-gray-500 mt-2 text-xs">Add Product</Text>
                </TouchableOpacity>
            );
        }

        return (
            <View className="flex-1 bg-[#161616] rounded-3xl p-4 border border-white/5">
                <TouchableOpacity
                    onPress={() => setSelection(prev => ({ ...prev, [slot]: null }))}
                    className="absolute top-2 right-2 z-10"
                >
                    <IconSymbol name="xmark.circle.fill" size={20} color="#333" />
                </TouchableOpacity>
                <View className="items-center mb-4">
                    <View className="w-16 h-16 bg-white/5 rounded-2xl items-center justify-center mb-3">
                        <Text className="text-white text-2xl font-black">{product.score}</Text>
                    </View>
                    <Text className="text-white font-bold text-center text-sm" numberOfLines={2}>{product.name}</Text>
                    <Text className="text-gray-500 text-[10px] text-center" numberOfLines={1}>{product.brand}</Text>
                </View>

                <View className="space-y-3">
                    <View>
                        <Text className="text-[#FF4B4B] text-[10px] font-bold uppercase mb-1">Harmful</Text>
                        <Text className="text-white text-xs">{product.harmful.length || 0} flags</Text>
                    </View>
                    <View>
                        <Text className="text-[#00FF94] text-[10px] font-bold uppercase mb-1">Beneficial</Text>
                        <Text className="text-white text-xs">{product.beneficial.length || 0} hits</Text>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <View className="flex-1 bg-[#0A0A0A]">
            <SafeAreaView className="flex-1">
                <View className="px-6 py-4">
                    <View className="flex-row items-center justify-between mb-8">
                        <View className="flex-row items-center">
                            <TouchableOpacity onPress={() => router.back()} className="mr-4">
                                <IconSymbol name="xmark" size={24} color="white" />
                            </TouchableOpacity>
                            <Text className="text-white text-2xl font-bold">Compare</Text>
                        </View>
                        <TouchableOpacity
                            disabled={!selection.p1 || !selection.p2}
                            className={`px-4 py-2 rounded-full ${(!selection.p1 || !selection.p2) ? 'bg-white/5' : 'bg-[#00E0FF]'}`}
                        >
                            <Text className={`font-bold text-xs ${(!selection.p1 || !selection.p2) ? 'text-gray-600' : 'text-black'}`}>RESET</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Comparison Area */}
                    <View className="flex-row space-x-4 mb-8">
                        {renderProductCard(selection.p1, 'p1')}
                        {renderProductCard(selection.p2, 'p2')}
                    </View>

                    {/* Detailed Comparison Table */}
                    {selection.p1 && selection.p2 && (
                        <View className="bg-[#111111] rounded-3xl p-6 border border-white/5">
                            <Text className="text-white font-bold mb-4 uppercase tracking-widest text-xs">Verdict</Text>
                            <View className="flex-row items-center justify-between mb-4">
                                <View className="flex-1">
                                    <Text className="text-gray-400 text-xs text-center">{selection.p1.name}</Text>
                                    <Text className="text-white text-center font-bold">{selection.p1.score}</Text>
                                </View>
                                <View className="px-4">
                                    <IconSymbol name="arrow.left.and.right" size={20} color="#333" />
                                </View>
                                <View className="flex-1">
                                    <Text className="text-gray-400 text-xs text-center">{selection.p2.name}</Text>
                                    <Text className="text-white text-center font-bold">{selection.p2.score}</Text>
                                </View>
                            </View>
                            <View className="bg-white/5 p-4 rounded-2xl">
                                <Text className="text-white text-sm text-center">
                                    {selection.p1.score > selection.p2.score
                                        ? `${selection.p1.name} is the healthier choice based on ingredients.`
                                        : selection.p2.score > selection.p1.score
                                            ? `${selection.p2.name} is the healthier choice based on ingredients.`
                                            : "Both products have a similar health profile."
                                    }
                                </Text>
                            </View>
                        </View>
                    )}
                </View>
            </SafeAreaView>

            {/* Selection Modal/Overlay */}
            {showPicker && (
                <View className="absolute inset-0 bg-black/90 z-50">
                    <SafeAreaView className="flex-1">
                        <View className="px-6 py-4 flex-row justify-between items-center border-b border-white/5">
                            <Text className="text-white text-xl font-bold">Pick from History</Text>
                            <TouchableOpacity onPress={() => setShowPicker(null)}>
                                <IconSymbol name="xmark.circle.fill" size={32} color="white" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView className="flex-1 px-6 pt-4">
                            {scans.map((scan) => (
                                <TouchableOpacity
                                    key={scan.id}
                                    onPress={() => handleSelect(scan)}
                                    className="bg-[#161616] p-4 rounded-2xl mb-4 border border-white/5 flex-row items-center"
                                >
                                    <View className="w-10 h-10 bg-white/5 rounded-xl items-center justify-center mr-4">
                                        <Text className="text-white font-bold text-lg">{scan.score < 40 ? 'D' : scan.score < 60 ? 'C' : scan.score < 80 ? 'B' : 'A'}</Text>
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-white font-semibold">{scan.product_name}</Text>
                                        <Text className="text-gray-500 text-xs">{scan.brand}</Text>
                                    </View>
                                    <IconSymbol name="plus" size={20} color="#00E0FF" />
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </SafeAreaView>
                </View>
            )}
        </View>
    );
}
