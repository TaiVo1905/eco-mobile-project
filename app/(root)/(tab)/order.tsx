import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getOrdersByUser } from '@/services/db-service';
import { Order } from '@/constants/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const OrdersScreen = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const router = useRouter();

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    const json = await AsyncStorage.getItem('loggedInUser');
    if (json) {
      const user = JSON.parse(json);
      const data = await getOrdersByUser(user.id);
      setOrders(data);
    }
  };

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'pending': return '#FF9800';
          case 'completed': return '#4CAF50';
          case 'cancelled': return '#F44336';
          default: return '#999';
      }
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <View style={styles.card}>
       <View style={styles.row}>
           <Text style={styles.orderId}>Đơn hàng #{item.id}</Text>
           <Text style={styles.date}>{new Date(item.orderDate).toLocaleDateString()}</Text>
       </View>
       <View style={styles.divider}/>
       <View style={styles.row}>
           <Text style={{color: '#666'}}>Trạng thái:</Text>
           <Text style={{color: getStatusColor(item.status), fontWeight: 'bold', textTransform: 'uppercase'}}>
               {item.status === 'pending' ? 'Đang xử lý' : item.status}
           </Text>
       </View>
       <View style={styles.row}>
           <Text style={{color: '#666'}}>Tổng tiền:</Text>
           <Text style={styles.total}>{item.totalPrice.toLocaleString()} đ</Text>
       </View>
       
       <Text style={styles.address}>Giao đến: {item.address} - {item.phone}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
         <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} /></TouchableOpacity>
         <Text style={styles.title}>Lịch sử đơn hàng</Text>
         <View style={{width: 24}}/>
      </View>
      <FlatList 
         data={orders}
         renderItem={renderOrder}
         keyExtractor={item => item.id.toString()}
         contentContainerStyle={{padding: 15}}
         ListEmptyComponent={<Text style={{textAlign: 'center', marginTop: 50, color: '#888'}}>Bạn chưa có đơn hàng nào</Text>}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: '#fff' },
  title: { fontSize: 18, fontWeight: 'bold' },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 15, marginBottom: 15, elevation: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  orderId: { fontWeight: 'bold', fontSize: 16 },
  date: { color: '#888' },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 8 },
  total: { fontSize: 16, fontWeight: 'bold', color: '#E91E63' },
  address: { marginTop: 10, fontSize: 13, color: '#555', fontStyle: 'italic' }
});

export default OrdersScreen;