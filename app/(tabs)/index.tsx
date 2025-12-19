import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter, useFocusEffect } from 'expo-router';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getScans, getWeeklyStats, ScanRecord } from '@/services/storage';
import React, { useState, useCallback } from 'react';
import { TrendChart } from '@/components/ui/TrendChart';

export default function HomeScreen() {
    const router = useRouter();
    const [recentScans, setRecentScans] = useState<ScanRecord[]>([]);
    const [weeklyStats, setWeeklyStats] = useState<Array<{ day: string, average: number }>>([]);
    const [nutritionMix, setNutritionMix] = useState({ whole: 0, processed: 0 });

    const loadData = useCallback(async () => {
        try {
            const scans = await getScans();
            setRecentScans(scans.slice(0, 5));

            const stats = await getWeeklyStats();
            setWeeklyStats(stats);

            // Calculate Nutrition Mix
            if (scans.length > 0) {
                const wholeCount = scans.filter(s => s.score >= 70).length;
                const processedCount = scans.length - wholeCount;
                setNutritionMix({
                    whole: Math.round((wholeCount / scans.length) * 100),
                    processed: Math.round((processedCount / scans.length) * 100)
                });
            }
        } catch (error) {
            console.error('Failed to load home data:', error);
        }
    }, []);


    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const getScoreDisplay = (score: number) => {
        if (score >= 80) return { label: 'A', color: 'text-green-400' };
        if (score >= 60) return { label: 'B', color: 'text-yellow-400' };
        if (score >= 40) return { label: 'C', color: 'text-orange-400' };
        return { label: 'D', color: 'text-red-400' };
    };

    const getTimeAgo = (timestamp: string) => {
        const seconds = Math.floor((new Date().getTime() - new Date(timestamp).getTime()) / 1000);
        if (seconds < 60) return 'Just now';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        return new Date(timestamp).toLocaleDateString();
    };

    return (
        <View className="flex-1 bg-[#0A0A0A]">
            <SafeAreaView className="flex-1">
                <ScrollView className="px-6" showsVerticalScrollIndicator={false}>
                    {/* Header */}
                    <View className="flex-row justify-between items-center py-6">
                        <View>
                            <Text className="text-gray-400 text-sm font-medium">Welcome back,</Text>
                            <Text className="text-white text-3xl font-bold mt-1">Health Scout</Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => router.push('/profile' as any)}
                            className="w-12 h-12 rounded-full bg-[#1A1A1A] items-center justify-center border border-white/10"
                        >
                            <IconSymbol name="person.fill" size={24} color="#00E0FF" />
                        </TouchableOpacity>
                    </View>

                    {/* Main Action Card */}
                    <TouchableOpacity
                        onPress={() => router.push('/scan' as any)}
                        className="mb-6"
                    >
                        <View className="bg-[#111111] rounded-3xl p-6 border border-[#00E0FF]/30 overflow-hidden relative">
                            <View className="absolute -top-20 -right-20 w-40 h-40 bg-[#00E0FF] opacity-10 rounded-full blur-3xl" />
                            <View className="flex-row items-center mb-4">
                                <View className="w-12 h-12 bg-[#00E0FF]/20 rounded-2xl items-center justify-center mr-4">
                                    <IconSymbol name="viewfinder" size={28} color="#00E0FF" />
                                </View>
                                <View>
                                    <Text className="text-white text-xl font-bold">Start Scanning</Text>
                                    <Text className="text-gray-400 text-xs">Analyze ingredients instantly</Text>
                                </View>
                            </View>
                            <View className="bg-white/5 rounded-2xl p-4 flex-row items-center justify-between">
                                <Text className="text-[#00E0FF] font-medium">Point your camera at a label</Text>
                                <IconSymbol name="chevron.right" size={16} color="#00E0FF" />
                            </View>
                        </View>
                    </TouchableOpacity>

                    {/* Weekly Insight & Trend Chart */}
                    <View className="bg-[#111111] rounded-[32px] p-6 mb-8 border border-white/5">
                        <View className="flex-row justify-between items-center mb-6">
                            <View>
                                <Text className="text-white text-lg font-bold">Weekly Insight</Text>
                                <Text className="text-gray-500 text-xs mt-1">Health performance trend</Text>
                            </View>
                            <View className="bg-[#00FF94]/10 px-3 py-1 rounded-full">
                                <Text className="text-[#00FF94] text-[10px] font-bold">↑ 8%</Text>
                            </View>
                        </View>
                        <TrendChart data={weeklyStats} />
                    </View>

                    {/* Nutrition Mix Breakdown */}
                    <View className="flex-row mb-8 space-x-4">
                        <View className="flex-1 bg-[#161616] p-6 rounded-[32px] border border-white/5">
                            <Text className="text-gray-500 text-[10px] font-bold uppercase mb-2">Whole Foods</Text>
                            <Text className="text-white text-2xl font-black mb-1">{nutritionMix.whole}%</Text>
                            <View className="h-1.5 bg-white/5 rounded-full overflow-hidden w-full">
                                <View className="h-full bg-[#00FF94]" style={{ width: `${nutritionMix.whole}%` }} />
                            </View>
                        </View>
                        <View className="flex-1 bg-[#161616] p-6 rounded-[32px] border border-white/5">
                            <Text className="text-gray-500 text-[10px] font-bold uppercase mb-2">Processed</Text>
                            <Text className="text-white text-2xl font-black mb-1">{nutritionMix.processed}%</Text>
                            <View className="h-1.5 bg-white/5 rounded-full overflow-hidden w-full">
                                <View className="h-full bg-[#FF4B4B]" style={{ width: `${nutritionMix.processed}%` }} />
                            </View>
                        </View>
                    </View>

                    {/* Secondary Actions */}
                    <View className="flex-row mb-8 space-x-4">

                        <TouchableOpacity
                            onPress={() => router.push('/search' as any)}
                            className="flex-1 bg-[#161616] p-4 rounded-3xl border border-white/5"
                        >
                            <View className="w-10 h-10 bg-white/5 rounded-xl items-center justify-center mb-2">
                                <IconSymbol name="magnifyingglass" size={20} color="#00E0FF" />
                            </View>
                            <Text className="text-white font-bold">Search</Text>
                            <Text className="text-gray-500 text-[10px]">Find by name</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => router.push('/manual-entry' as any)}
                            className="flex-1 bg-[#161616] p-4 rounded-3xl border border-white/5"
                        >
                            <View className="w-10 h-10 bg-white/5 rounded-xl items-center justify-center mb-2">
                                <IconSymbol name="square.and.pencil" size={20} color="#00E0FF" />
                            </View>
                            <Text className="text-white font-bold">Manual</Text>
                            <Text className="text-gray-500 text-[10px]">Paste ingredients</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => router.push('/compare' as any)}
                            className="flex-1 bg-[#161616] p-4 rounded-3xl border border-white/5"
                        >
                            <View className="w-10 h-10 bg-white/5 rounded-xl items-center justify-center mb-2">
                                <IconSymbol name="arrow.left.and.right" size={20} color="#00E0FF" />
                            </View>
                            <Text className="text-white font-bold">Compare</Text>
                            <Text className="text-gray-500 text-[10px]">Side-by-side</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Recent Activity */}
                    <View className="flex-row justify-between items-center mb-4">
                        <Text className="text-white text-lg font-bold">Recent Analysis</Text>
                        <TouchableOpacity onPress={() => router.push('/history')}>
                            <Text className="text-[#00E0FF] text-sm">View All</Text>
                        </TouchableOpacity>
                    </View>

                    <View className="mb-8">
                        {recentScans.length === 0 ? (
                            <View className="bg-[#161616] rounded-2xl p-8 items-center border border-white/5">
                                <Text className="text-gray-500 text-center">No recent activity. Start scanning to see results here!</Text>
                            </View>
                        ) : (
                            recentScans.map((scan) => {
                                const scoreInfo = getScoreDisplay(scan.score);
                                return (
                                    <TouchableOpacity
                                        key={scan.id}
                                        onPress={() => router.push({
                                            pathname: '/results',
                                            params: {
                                                data: scan.analysis_json,
                                                id: scan.id?.toString()
                                            }
                                        })}
                                        className="bg-[#161616] rounded-2xl p-4 border border-white/5 flex-row items-center mb-4"
                                    >
                                        <View className="w-12 h-12 bg-white/5 rounded-xl items-center justify-center mr-4">
                                            <IconSymbol name="leaf.fill" size={20} color="#00E0FF" />
                                        </View>
                                        <View className="flex-1">
                                            <Text className="text-white font-semibold" numberOfLines={1}>{scan.product_name}</Text>
                                            <Text className="text-gray-500 text-xs">{getTimeAgo(scan.timestamp)}</Text>
                                        </View>
                                        <View className="w-10 h-10 items-center justify-center">
                                            <Text className={`text-xl font-black ${scoreInfo.color}`}>{scoreInfo.label}</Text>
                                        </View>
                                    </TouchableOpacity>
                                );
                            })
                        )}
                    </View>

                    {/* Daily Insight */}
                    <View className="mb-12">
                        <Text className="text-white text-lg font-bold mb-4">Daily Insight</Text>
                        <View className="bg-[#1A1A1A] rounded-3xl p-6 border border-white/5">
                            <Text className="text-[#00E0FF] font-bold text-xs uppercase mb-2">Pro Tip</Text>
                            <Text className="text-white text-base leading-6">
                                Most ultra-processed foods contain hidden sodium. Always check for ingredient names like &quot;Monosodium Glutamate&quot; or &quot;Disodium Phosphate&quot;.
                            </Text>
                        </View>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
