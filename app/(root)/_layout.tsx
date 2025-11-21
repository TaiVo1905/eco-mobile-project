import { Stack } from 'expo-router';
import TabLayout from './(tab)/_layout';

export default function RootLayout() {
    
  return (
      <Stack>
        <Stack.Screen name="(tab)" options={{ headerShown: false }} />
        <Stack.Screen name="about" options={{ headerShown: false }} />
        <Stack.Screen name="details" options={{ headerShown: false }} />
        <Stack.Screen name="categories" options={{ headerShown: false }} />
      </Stack>
  );
}
