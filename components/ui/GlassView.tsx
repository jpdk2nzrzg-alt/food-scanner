import { BlurView, BlurViewProps } from 'expo-blur';
import { View, ViewProps, Platform } from 'react-native';

const cn = (...classes: (string | undefined)[]) => classes.filter(Boolean).join(' ');

interface GlassViewProps extends ViewProps {
    intensity?: number;
    tint?: BlurViewProps['tint'];
    blurClassName?: string;
}

export function GlassView({
    children,
    style,
    className,
    intensity = 50,
    tint = 'dark',
    blurClassName,
    ...props
}: GlassViewProps) {
    if (Platform.OS === 'android') {
        // Fallback for Android (BlurView can be expensive or inconsistent)
        return (
            <View
                className={cn(`bg-[#1A1A1A]/90 border border-white/10 overflow-hidden`, className)}
                style={style}
                {...props}
            >
                {children}
            </View>
        );
    }

    return (
        <View className={cn('overflow-hidden border border-white/10', className)} style={style} {...props}>
            <BlurView
                intensity={intensity}
                tint={tint}
                className={cn('absolute inset-0', blurClassName)}
            />
            {children}
        </View>
    );
}
