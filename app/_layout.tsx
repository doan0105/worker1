import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({});

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="item/[id]"
          options={{
            headerShown: true,
            headerTitle: 'Chi tiết đồ vật',
            headerBackTitle: 'Quay lại',
            headerTintColor: '#FF6B35',
            headerStyle: { backgroundColor: '#FFF8F0' },
            presentation: 'card',
          }}
        />
        <Stack.Screen
          name="review"
          options={{
            headerShown: true,
            headerTitle: 'Xác nhận đồ vật',
            headerBackTitle: 'Quay lại',
            headerTintColor: '#FF6B35',
            headerStyle: { backgroundColor: '#FFF8F0' },
            presentation: 'modal',
          }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}
