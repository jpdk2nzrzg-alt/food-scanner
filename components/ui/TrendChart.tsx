import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, withSpring } from 'react-native-reanimated';

interface StatPoint {
    day: string;
    average: number;
}

interface TrendChartProps {
    data: StatPoint[];
}

export function TrendChart({ data }: TrendChartProps) {
    // Fill dummy data if empty for visual appeal
    const displayData = data.length > 0 ? data : [
        { day: 'M', average: 0 },
        { day: 'T', average: 0 },
        { day: 'W', average: 0 },
        { day: 'T', average: 0 },
        { day: 'F', average: 0 },
        { day: 'S', average: 0 },
        { day: 'S', average: 0 },
    ];

    return (
        <View className="flex-row items-end justify-between h-32 px-2">
            {displayData.map((item, index) => (
                <View key={index} className="items-center flex-1">
                    <View className="w-full items-center">
                        <Animated.View
                            entering={FadeInDown.delay(index * 100)}
                            style={[
                                {
                                    width: 12,
                                    borderRadius: 6,
                                    backgroundColor: item.average >= 80 ? '#00FF94' : item.average >= 50 ? '#00E0FF' : '#FF4B4B',
                                    opacity: item.average === 0 ? 0.1 : 1,
                                    height: `${Math.max(10, item.average)}%`
                                }
                            ]}
                        />
                    </View>
                    <Text className="text-[10px] text-gray-500 mt-2 font-bold uppercase">{item.day[0]}</Text>
                </View>
            ))}
        </View>
    );
}
