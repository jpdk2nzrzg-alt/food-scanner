import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState, useEffect, useRef } from 'react';
import { Button, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useNavigation } from 'expo-router';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, withSpring } from 'react-native-reanimated';
import { GlassView } from '@/components/ui/GlassView';
import { Ionicons } from '@expo/vector-icons';
import { fetchProductByBarcode, analyzeIngredients } from '@/services/api';
import { saveScan } from '@/services/storage';
import { extractTextFromImage } from '@/services/ocr';

type ScanMode = 'barcode' | 'label';

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanMode, setScanMode] = useState<ScanMode>('barcode');
  const router = useRouter();
  const navigation = useNavigation();
  const cameraRef = useRef<CameraView>(null);

  // Animation for scanning line
  const scanLineY = useSharedValue(0);
  const frameWidth = useSharedValue(280);
  const frameHeight = useSharedValue(280);

  useEffect(() => {
    scanLineY.value = withRepeat(
      withTiming(1, { duration: 2000, easing: Easing.linear }),
      -1,
      true
    );
  }, [scanLineY]);

  useEffect(() => {
    if (scanMode === 'barcode') {
      frameWidth.value = withSpring(280);
      frameHeight.value = withSpring(280);
    } else {
      frameWidth.value = withSpring(320);
      frameHeight.value = withSpring(200);
    }
  }, [scanMode, frameWidth, frameHeight]);

  const animatedLineStyle = useAnimatedStyle(() => ({
    top: `${scanLineY.value * 100}%`,
  }));

  const animatedFrameStyle = useAnimatedStyle(() => ({
    width: frameWidth.value,
    height: frameHeight.value,
  }));

  if (!permission) {
    return <View className="flex-1 bg-black" />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <Button onPress={requestPermission} title="grant permission" />
      </View>
    );
  }

  const handleBarCodeScanned = async ({ type, data }: { type: string; data: string }) => {
    if (isAnalyzing || scanMode !== 'barcode') return;
    setScanned(true);
    setIsAnalyzing(true);

    try {
      const product = await fetchProductByBarcode(data);
      if (product) {
        const id = await saveScan({
          barcode: data,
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
      } else {
        alert('Product not found in database');
      }
    } catch (error) {
      console.error('Scan error:', error);
      alert('Error analyzing product');
    } finally {
      setIsAnalyzing(false);
      setTimeout(() => setScanned(false), 2000);
    }
  };

  const handleLabelCapture = async () => {
    if (isAnalyzing || !cameraRef.current) return;
    setIsAnalyzing(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.5 });
      if (photo) {
        const extractedText = await extractTextFromImage(photo.uri);
        const analysis = analyzeIngredients(extractedText);

        const product = {
          name: "Scanned Label",
          brand: "Unknown Brand",
          ingredients_text: extractedText,
          image_url: photo.uri,
          ...analysis
        };

        await saveScan({
          barcode: 'label-scan',
          product_name: product.name,
          brand: product.brand,
          score: product.score,
          analysis_json: JSON.stringify(product)
        });

        router.push({
          pathname: '/results',
          params: { data: JSON.stringify(product) }
        });
      }
    } catch (error) {
      console.error('Label capture error:', error);
      alert('Error processing label image');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAction = () => {
    if (scanMode === 'barcode') {
      // Manual barcode simulation for demo
      handleBarCodeScanned({ type: 'manual', data: '3017620422003' });
    } else {
      handleLabelCapture();
    }
  };

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      >
        <SafeAreaView className="flex-1 justify-between p-6">
          {/* Header */}
          <View className="flex-row items-center justify-between w-full relative z-10">
            <TouchableOpacity
              onPress={() => {
                const canGoBack = navigation.canGoBack();
                if (canGoBack) {
                  router.back();
                } else {
                  router.replace('/' as any);
                }
              }}
              className="z-20"
            >
              <GlassView intensity={20} className="w-10 h-10 rounded-full items-center justify-center bg-white/10">
                <Ionicons name="arrow-back" size={24} color="white" />
              </GlassView>
            </TouchableOpacity>

            <View className="absolute inset-x-0 items-center pointer-events-none">
              <GlassView intensity={30} className="px-6 py-2 rounded-full">
                <Text className="text-[#00E0FF] font-bold tracking-[4px] uppercase text-xs font-sans">
                  {scanMode === 'barcode' ? 'Barcode Mode' : 'Label Mode'}
                </Text>
              </GlassView>
            </View>

            <View className="w-10" />
          </View>

          {/* Mode Switcher */}
          <View className="items-center mt-4">
            <GlassView intensity={20} className="flex-row p-1 rounded-full bg-white/5 border border-white/10">
              <TouchableOpacity
                onPress={() => setScanMode('barcode')}
                className={`px-6 py-2 rounded-full ${scanMode === 'barcode' ? 'bg-[#00E0FF]' : ''}`}
              >
                <Text className={`font-bold text-xs ${scanMode === 'barcode' ? 'text-black' : 'text-white'}`}>BARCODE</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setScanMode('label')}
                className={`px-6 py-2 rounded-full ${scanMode === 'label' ? 'bg-[#00E0FF]' : ''}`}
              >
                <Text className={`font-bold text-xs ${scanMode === 'label' ? 'text-black' : 'text-white'}`}>LABEL</Text>
              </TouchableOpacity>
            </GlassView>
          </View>

          {/* Central Scan Frame */}
          <View className="flex-1 justify-center items-center">
            <Animated.View
              style={[animatedFrameStyle]}
              className="rounded-3xl relative overflow-hidden"
            >
              {/* Corner Markers */}
              <View className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-neon-blue rounded-tl-xl" />
              <View className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-neon-blue rounded-tr-xl" />
              <View className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-neon-blue rounded-bl-xl" />
              <View className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-neon-blue rounded-br-xl" />

              {/* Scanning Line Animation */}
              <Animated.View
                style={[
                  { position: 'absolute', width: '100%', height: 2, backgroundColor: '#00E0FF', opacity: 0.8, shadowColor: '#00E0FF', shadowRadius: 10, shadowOpacity: 1 },
                  animatedLineStyle
                ]}
              />
            </Animated.View>
          </View>

          {/* Bottom Controls */}
          <View className="items-center pb-8">
            <Text className="text-white/80 text-center mb-6 font-medium font-sans">
              {scanMode === 'barcode' ? 'Align barcode within the frame' : 'Align ingredient list within the frame'}
            </Text>

            <TouchableOpacity
              onPress={handleAction}
              disabled={isAnalyzing}
            >
              <GlassView intensity={40} className="px-10 py-5 rounded-2xl border-neon-blue/30 active:opacity-80">
                <Text className="text-white font-bold text-lg font-sans tracking-wide">
                  {isAnalyzing ? 'ANALYZING...' : scanMode === 'barcode' ? 'SHUTTER / SCAN' : 'TAKE PHOTO'}
                </Text>
              </GlassView>
            </TouchableOpacity>
          </View>

          {isAnalyzing && (
            <View className="absolute inset-0 bg-black/60 items-center justify-center z-50">
              <GlassView intensity={30} className="p-8 rounded-3xl items-center">
                <ActivityIndicator size="large" color="#00E0FF" />
                <Text className="text-white font-bold mt-4 font-sans text-center">
                  {scanMode === 'barcode' ? 'Analyzing Barcode...' : 'Processing Image & OCR...'}
                </Text>
              </GlassView>
            </View>
          )}
        </SafeAreaView>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
    color: '#fff',
  },
  camera: {
    flex: 1,
  },
});
