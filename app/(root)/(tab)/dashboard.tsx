import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getDashboardStats } from '@/services/db-service';


interface MenuItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
  color: string;
  description: string;
}

const AdminDashboard = () => {
  const router = useRouter();
  
  const [stats, setStats] = useState({ users: 0, categories: 0, products: 0 });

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

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const loadStats = async () => {
    const data = await getDashboardStats();
    setStats(data);
  };

  const handleLogout = async () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      { 
        text: 'Đồng ý', 
        onPress: async () => {
          await AsyncStorage.removeItem('loggedInUser');
          router.replace('/login'); 
        } 
      }
    ]);
  };

  const menuItems: MenuItem[] = [
    {
      id: 'users',
      title: 'Quản lý người dùng',
      icon: 'people',
      route: '/userManagement',
      color: '#4CAF50',
      description: 'Xem, xóa thành viên'
    },
    {
      id: 'categories',
      title: 'QL Loại sản phẩm',
      icon: 'list',
      route: '/categoryManagement',
      color: '#FF9800',
      description: 'Thêm, sửa danh mục'
    },
    {
      id: 'products',
      title: 'Quản lý Sản phẩm',
      icon: 'shirt',
      route: '/productManagement',
      color: '#2196F3',
      description: 'Nhập kho, cập nhật giá'
    },
    
    {
      id: 'orders',
      title: 'Quản lý đơn hàng',
      icon: 'cart',
      route: '/orderManagement',
      color: '#2196F3',
      description: 'Cập nhật trạng thái đơn hàng'
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Admin Dashboard</Text>
          <Text style={styles.headerSubtitle}>Xin chào, {user?.username}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
             <Text style={[styles.statNumber, { color: '#1565C0' }]}>{stats.users}</Text>
             <Text style={styles.statLabel}>Users</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
             <Text style={[styles.statNumber, { color: '#EF6C00' }]}>{stats.categories}</Text>
             <Text style={styles.statLabel}>Loại</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
             <Text style={[styles.statNumber, { color: '#2E7D32' }]}>{stats.products}</Text>
             <Text style={styles.statLabel}>Sản phẩm</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Chức năng quản lý</Text>

        <View style={styles.gridContainer}>
          {menuItems.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.card}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: item.color }]}>
                <Ionicons name={item.icon} size={32} color="#FFF" />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDesc}>{item.description}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#CCC" />
            </TouchableOpacity>
          ))}

           <TouchableOpacity 
              style={styles.card}
              onPress={() => Alert.alert("Coming soon")}
            >
              <View style={[styles.iconContainer, { backgroundColor: '#9C27B0' }]}>
                <Ionicons name="bar-chart" size={32} color="#FFF" />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Báo cáo doanh thu</Text>
                <Text style={styles.cardDesc}>Thống kê chi tiết</Text>
              </View>
            </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },

  header: {
    backgroundColor: '#6200ea',
    padding: 20,
    paddingBottom: 30,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: "#6200ea",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },
  headerSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 5 },
  logoutBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 12 },

  content: { padding: 20 },

  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -10, marginBottom: 25 },
  statCard: {
    width: '31%',
    padding: 15,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 3
  },
  statNumber: { fontSize: 22, fontWeight: 'bold', marginBottom: 4 },
  statLabel: { fontSize: 12, color: '#666', fontWeight: '600' },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15 },

  gridContainer: { gap: 15 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 15,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  iconContainer: {
    width: 50, height: 50, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center', marginRight: 15
  },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  cardDesc: { fontSize: 13, color: '#888', marginTop: 2 },
});

export default AdminDashboard;