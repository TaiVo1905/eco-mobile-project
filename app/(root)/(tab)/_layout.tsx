import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tabs, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text } from 'react-native';

export default function TabLayout() {
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);

  useFocusEffect(
  useCallback(() => {
    const loadUser = async () => {
      const loggedInUser = await AsyncStorage.getItem('loggedInUser');
      setUser(loggedInUser ? JSON.parse(loggedInUser) : null);
    };
    loadUser();
  }, [user?.role])
  );
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#E91E63' }}>
      <Tabs.Screen
        name="home"
        options={{
          title: 'Trang chủ',
          tabBarIcon: ({ color }) => <Text style={{ color }}>🏠</Text>,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Quản trị',
          tabBarIcon: ({ color }) => <Text style={{ color }}>🖥</Text>,
          headerShown: false,
          href: user?.role == 'admin' ? './dashboard': null,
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
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Tôi',
          tabBarIcon: ({ color }) => <Text style={{ color }}>👩</Text>,
        }}
      />
      {/* tabs ẩn */}
      <Tabs.Screen
        name="categories"
        options={{
          href: null, 
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="details"
        options={{
          href: null, 
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          href: null, 
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="order"
        options={{
          href: null, 
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          href: null, 
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="userManagement"
        options={{
          href: null, 
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="categoryManagement"
        options={{
          href: null, 
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="productManagement"
        options={{
          href: null, 
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="orderManagement"
        options={{
          href: null, 
          headerShown: false,
        }}
      />
    </Tabs>
  );
}