import { View, Text, Switch, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GlassView } from '@/components/ui/GlassView';
import { LinearGradient } from 'expo-linear-gradient';
import { usePreferences } from '@/hooks/usePreferences';
import { exportHistoryToCSV } from '@/services/export';
import { clearHistory, getScans } from '@/services/storage';
import { useState, useCallback } from 'react';

export default function ProfileScreen() {
    const router = useRouter();
    const { preferences, updatePreference, loading } = usePreferences();
    const [stats, setStats] = useState({ matchRate: 0, totalScans: 0 });

    const loadStats = useCallback(async () => {
        const scans = await getScans();
        if (scans.length === 0) return;

        let matches = 0;
        scans.forEach(scan => {
            const analysis = JSON.parse(scan.analysis_json);
            const allergens = analysis.allergens?.map((a: any) => a.name.toLowerCase()) || [];

            // Basic check: if user has dairy free pref, check if 'dairy' in allergens
            let isViolation = false;
            if (preferences.glutenFree && allergens.includes('gluten/wheat')) isViolation = true;
            if (preferences.dairyFree && allergens.includes('dairy')) isViolation = true;
            if (preferences.nutAllergy && (allergens.includes('peanuts') || allergens.includes('tree nuts'))) isViolation = true;

            if (!isViolation) matches++;
        });

        setStats({
            matchRate: Math.round((matches / scans.length) * 100),
            totalScans: scans.length
        });
    }, [preferences]);

    useFocusEffect(
        useCallback(() => {
            loadStats();
        }, [loadStats])
    );


    const handleExport = async () => {
        await exportHistoryToCSV();
    };

    const handleClearHistory = async () => {
        Alert.alert(
            'Clear History',
            'Are you sure you want to delete all scans? This cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: async () => {
                        await clearHistory();
                        Alert.alert('Success', 'History cleared');
                    }
                }
            ]
        );
    };

    const sections = [
        {
            title: 'Dietary Preferences',
            items: [
                { label: 'Gluten Free', icon: 'leaf-outline', value: preferences.glutenFree, key: 'glutenFree', type: 'switch' },
                { label: 'Vegan', icon: 'nutrition-outline', value: preferences.vegan, key: 'vegan', type: 'switch' },
                { label: 'Nut Allergy', icon: 'alert-circle-outline', value: preferences.nutAllergy, key: 'nutAllergy', type: 'switch' },
                { label: 'Dairy Free', icon: 'water-outline', value: preferences.dairyFree, key: 'dairyFree', type: 'switch' },
            ]
        },
        {
            title: 'Data & Privacy',
            items: [
                { label: 'Export History (CSV)', icon: 'download-outline', action: handleExport, type: 'action' },
                { label: 'Clear History', icon: 'trash-outline', action: handleClearHistory, type: 'action', color: '#FF4B4B' },
            ]
        }
    ];

    return (
        <View className="flex-1 bg-[#0D0D0D]">
            <LinearGradient
                colors={['#0D0D0D', '#090F12']}
                className="absolute inset-0"
            />
            <SafeAreaView className="flex-1 p-6">
                <View className="flex-row items-center mb-10 mt-4">
                    <TouchableOpacity onPress={() => router.replace('/' as any)} className="w-10 h-10 rounded-full bg-white/5 items-center justify-center mr-4">
                        <Ionicons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>
                    <View className="w-20 h-20 bg-[#161616] rounded-full items-center justify-center border border-white/10">
                        <Ionicons name="person" size={40} color="#00E0FF" />
                    </View>
                    <View className="ml-6">
                        <Text className="text-white text-2xl font-bold">Health Scout</Text>
                        <Text className="text-gray-500 text-sm">Premium Member</Text>
                    </View>
                </View>

                {/* Goals & Progress */}
                {stats.totalScans > 0 && (
                    <View className="mb-10">
                        <Text className="text-gray-500 font-bold uppercase tracking-widest text-[10px] mb-4 ml-2">Goals & Progress</Text>
                        <GlassView intensity={15} className="p-6 rounded-[32px] border border-neon-blue/20 bg-neon-blue/5">
                            <View className="flex-row justify-between items-center mb-4">
                                <View>
                                    <Text className="text-white text-lg font-bold">Preference Match</Text>
                                    <Text className="text-gray-500 text-xs">Adherence to your dietary goals</Text>
                                </View>
                                <Text className="text-[#00E0FF] text-2xl font-black">{stats.matchRate}%</Text>
                            </View>
                            <View className="h-2 bg-white/5 rounded-full overflow-hidden">
                                <View className="h-full bg-[#00E0FF]" style={{ width: `${stats.matchRate}%` }} />
                            </View>
                            <Text className="text-gray-500 text-[10px] mt-3 uppercase font-bold tracking-tighter">
                                {stats.matchRate === 100 ? 'Perfect score!' : `${stats.totalScans} items analyzed total`}
                            </Text>
                        </GlassView>
                    </View>
                )}

                {sections.map((section, sIdx) => (
                    <View key={sIdx} className="mb-10">
                        <Text className="text-gray-500 font-bold uppercase tracking-widest text-[10px] mb-4 ml-2">{section.title}</Text>
                        <GlassView intensity={10} className="rounded-[32px] overflow-hidden bg-white/5 border border-white/5">
                            {section.items.map((item: any, iIdx) => (
                                <View
                                    key={iIdx}
                                    className={`flex-row items-center justify-between p-6 ${iIdx !== section.items.length - 1 ? 'border-b border-white/5' : ''}`}
                                >
                                    <View className="flex-row items-center flex-1">
                                        <View className="w-10 h-10 rounded-2xl bg-white/5 items-center justify-center mr-4">
                                            <Ionicons name={item.icon as any} size={20} color={item.color || "white"} />
                                        </View>
                                        <Text className={`text-lg font-medium ${item.color ? '' : 'text-white'}`} style={item.color ? { color: item.color } : {}}>{item.label}</Text>
                                    </View>

                                    {item.type === 'switch' ? (
                                        <Switch
                                            value={item.value}
                                            onValueChange={(val) => updatePreference(item.key as any, val)}
                                            trackColor={{ false: '#333', true: '#00E0FF' }}
                                            thumbColor={item.value ? '#fff' : '#999'}
                                        />
                                    ) : (
                                        <TouchableOpacity onPress={item.action} className="w-10 h-10 items-center justify-center bg-white/5 rounded-full">
                                            <Ionicons name="chevron-forward" size={18} color="#666" />
                                        </TouchableOpacity>
                                    )}
                                </View>
                            ))}
                        </GlassView>
                    </View>
                ))}

                <TouchableOpacity className="mt-auto mb-8">
                    <View className="w-full py-5 rounded-3xl items-center justify-center bg-white/5 border border-white/5">
                        <Text className="text-gray-500 font-bold text-lg">Sign Out</Text>
                    </View>
                </TouchableOpacity>
            </SafeAreaView>
        </View>
    );
}
