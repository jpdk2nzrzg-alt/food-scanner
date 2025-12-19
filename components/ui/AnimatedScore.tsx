import { useEffect } from 'react';
import { Text } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    interpolateColor,
    interpolate
} from 'react-native-reanimated';

interface AnimatedScoreProps {
    score: number;
    size?: number;
}

export function AnimatedScore({ score, size = 128 }: AnimatedScoreProps) {
    const progress = useSharedValue(0);

    useEffect(() => {
        progress.value = 0;
        progress.value = withTiming(score, { duration: 1500 });
    }, [score, progress]);

    const circleStyle = useAnimatedStyle(() => {
        const borderColor = interpolateColor(
            progress.value,
            [0, 50, 80, 100],
            ['#333333', '#FF2E2E', '#FFD600', '#00FF94']
        );

        return {
            borderColor,
            transform: [{ scale: interpolate(progress.value, [0, 100], [0.8, 1]) }]
        };
    });

    const textStyle = useAnimatedStyle(() => {
        return {
            opacity: interpolate(progress.value, [0, 10], [0, 1])
        };
    });

    return (
        <Animated.View
            className="rounded-full border-[8px] items-center justify-center bg-black/30"
            style={[
                { width: size, height: size },
                circleStyle
            ]}
        >
            <Animated.Text
                className="text-4xl font-bold text-white font-sans"
                style={textStyle}
            >
                {score}
            </Animated.Text>
            <Text className="text-zinc-400 text-xs mt-1 font-medium tracking-wide">SCORE</Text>
        </Animated.View>
    );
}
