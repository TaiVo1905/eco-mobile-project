import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Platform, StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const Header = () => {
  const router = useRouter();
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);

  useFocusEffect(
    useCallback(() => {
      const loadUser = async () => {
        try {
          const loggedInUser = await AsyncStorage.getItem('loggedInUser');
          setUser(loggedInUser ? JSON.parse(loggedInUser) : null);
        } catch (error) {
          console.error("Lỗi load user:", error);
        }
      };
      loadUser();
    }, [])
  );

  const handleLogout = () => {
    Alert.alert("Đăng xuất", "Bạn có chắc chắn muốn đăng xuất?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Đồng ý",
        onPress: async () => {
          await AsyncStorage.removeItem('loggedInUser');
          setUser(null);
          router.replace('/login'); 
        }
      }
    ]);
  };

  if (!user) return null;

  const avatarLetter = user.username ? user.username.charAt(0).toUpperCase() : 'U';
  const isAdmin = user.role === 'admin';

  return (
    <View style={styles.container}>
      <View style={styles.profileSection}>
        <View style={[styles.avatar, isAdmin ? styles.avatarAdmin : styles.avatarUser]}>
          <Text style={styles.avatarText}>{avatarLetter}</Text>
        </View>
        
        <View style={styles.textContainer}>
          <Text style={styles.greeting}>Xin chào,</Text>
          <Text style={styles.username} numberOfLines={1}>
            {user.username} 
            {isAdmin && <Ionicons name="shield-checkmark" size={14} color="#FFD700" style={{marginLeft: 5}}/>}
          </Text>
        </View>
      </View>

      <TouchableOpacity 
        onPress={handleLogout} 
        style={styles.logoutButton}
        activeOpacity={0.7}
      >
        <Ionicons name="log-out-outline" size={24} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#6200ea',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 8,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight! + 10 : 15,
  },
  
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarUser: { backgroundColor: '#00BFA5' },
  avatarAdmin: { backgroundColor: '#FF5252' },
  
  avatarText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },

  textContainer: {
    justifyContent: 'center',
  },
  greeting: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  username: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },

  logoutButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
});

export default Header;