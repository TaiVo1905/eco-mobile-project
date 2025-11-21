import { Tabs } from 'expo-router';
import { Text } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#E91E63' }}>
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <Text style={{ color }}>🏠</Text>,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="signup"
        options={{
          title: 'Đăng ký',
          tabBarIcon: ({ color }) => <Text style={{ color }}>➕</Text>,
        }}
      />
      <Tabs.Screen
        name="login"
        options={{
          title: 'Đăng nhập',
          tabBarIcon: ({ color }) => <Text style={{ color }}>🔒</Text>,
        }}
      />
    </Tabs>
  );
}