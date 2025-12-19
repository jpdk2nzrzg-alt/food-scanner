import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GlassView } from '@/components/ui/GlassView';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { getScans, ScanRecord } from '@/services/storage';
import React, { useState, useCallback } from 'react';

export default function HistoryScreen() {
    const router = useRouter();
    const [scans, setScans] = useState<ScanRecord[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadScans = useCallback(async () => {
        try {
            const data = await getScans();
            setScans(data);
        } catch (error) {
            console.error('Failed to load scans:', error);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadScans();
        }, [loadScans])
    );

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadScans();
        setRefreshing(false);
    }, [loadScans]);

    const handlePress = (scan: ScanRecord) => {
        router.push({
            pathname: '/results',
            params: {
                data: scan.analysis_json,
                id: scan.id?.toString()
            }
        });
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return '#00FF94';
        if (score >= 50) return '#FFD600';
        return '#FF2E2E';
    };

    return (
        <View className="flex-1 bg-[#0D0D0D]">
            <LinearGradient
                colors={['#0D0D0D', '#090F12']}
                className="absolute inset-0"
            />
            <SafeAreaView className="flex-1">
                <View className="px-6 py-4 flex-row items-center justify-between">
                    <TouchableOpacity onPress={() => router.replace('/' as any)} className="w-10 h-10 rounded-full bg-white/5 items-center justify-center mr-4">
                        <Ionicons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>
                    <Text className="text-white text-3xl font-bold font-sans tracking-tight flex-1">Scan History</Text>
                    <TouchableOpacity className="w-10 h-10 rounded-full bg-white/5 items-center justify-center">
                        <Ionicons name="filter" size={20} color="white" />
                    </TouchableOpacity>
                </View>

                <ScrollView
                    className="flex-1 px-6"
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="white" />
                    }
                >
                    {scans.length === 0 ? (
                        <View className="flex-1 items-center justify-center py-20">
                            <Ionicons name="receipt-outline" size={64} color="white" style={{ opacity: 0.2 }} />
                            <Text className="text-white/40 font-sans mt-4">No scans yet. Start scanning!</Text>
                        </View>
                    ) : (
                        scans.map((item, index) => (
                            <Animated.View
                                key={item.id || index}
                                entering={FadeInDown.delay(index * 100).duration(500)}
                            >
                                <TouchableOpacity
                                    onPress={() => handlePress(item)}
                                    activeOpacity={0.7}
                                >
                                    <GlassView intensity={15} className="p-5 rounded-3xl mb-4 bg-white/5 flex-row items-center border border-white/5">
                                        <View
                                            className="w-14 h-14 rounded-2xl items-center justify-center mr-4"
                                            style={{ backgroundColor: `${getScoreColor(item.score)}20` }}
                                        >
                                            <Text
                                                className="text-2xl font-bold"
                                                style={{ color: getScoreColor(item.score) }}
                                            >
                                                {item.score}
                                            </Text>
                                        </View>
                                        <View className="flex-1">
                                            <Text className="text-white font-bold text-lg font-sans" numberOfLines={1}>{item.product_name}</Text>
                                            <View className="flex-row items-center mt-1">
                                                <Text className="text-white/50 text-xs font-sans uppercase tracking-[1px]">{item.brand}</Text>
                                                <Text className="text-white/30 text-xs font-sans mx-2">•</Text>
                                                <Text className="text-white/50 text-xs font-sans">{new Date(item.timestamp).toLocaleDateString()}</Text>
                                            </View>
                                        </View>
                                        <Ionicons name="chevron-forward" size={20} color="white" style={{ opacity: 0.3 }} />
                                    </GlassView>
                                </TouchableOpacity>
                            </Animated.View>
                        ))
                    )}
                    <View className="h-24" />
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
