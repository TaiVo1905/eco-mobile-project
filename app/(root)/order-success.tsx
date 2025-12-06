import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getOrderWithItems } from '@/services/db-service';
import { Order, OrderItem } from '@/constants/types';

const OrderSuccessScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { orderId } = params;

  const [order, setOrder] = useState<Order & { items: OrderItem[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      loadOrderDetails();
    }
  }, [orderId]);

  const loadOrderDetails = async () => {
    const data = await getOrderWithItems(Number(orderId));
    setOrder(data);
    setLoading(false);
  };

  if (loading) {
     return <View style={styles.center}><ActivityIndicator size="large" color="#4CAF50"/></View>;
  }

  if (!order) {
     return <View style={styles.center}><Text>Không tìm thấy đơn hàng</Text></View>;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        
        <View style={styles.successHeader}>
            <View style={styles.iconCircle}>
                <Ionicons name="checkmark" size={40} color="#fff" />
            </View>
            <Text style={styles.successTitle}>Đặt hàng thành công!</Text>
            <Text style={styles.successSub}>Cảm ơn bạn đã mua sắm</Text>
        </View>

        <View style={styles.receiptCard}>
            <View style={styles.receiptHeader}>
                <Text style={styles.receiptTitle}>HÓA ĐƠN THANH TOÁN</Text>
                <Text style={styles.receiptId}>Mã đơn: #{order.id}</Text>
                <Text style={styles.receiptDate}>{new Date(order.orderDate).toLocaleString()}</Text>
            </View>
            
            <View style={styles.dashedLine} />

            <View style={styles.itemList}>
                {order.items?.map((item, index) => (
                    <View key={index} style={styles.itemRow}>
                        <Text style={styles.qty}>{item.quantity}x</Text>
                        <Text style={styles.itemName} numberOfLines={1}>{item.productName}</Text>
                        <Text style={styles.itemPrice}>
                            {(item.price * item.quantity).toLocaleString()} đ
                        </Text>
                    </View>
                ))}
            </View>

            <View style={styles.dashedLine} />

            <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>TỔNG CỘNG</Text>
                <Text style={styles.totalValue}>{order.totalPrice.toLocaleString()} đ</Text>
            </View>

            <View style={styles.infoSection}>
                <Text style={styles.infoLabel}>Người nhận:</Text>
                <Text style={styles.infoValue}>{order.address}</Text>
                <Text style={styles.infoValue}>{order.phone}</Text>
            </View>
            
             <View style={styles.infoSection}>
                <Text style={styles.infoLabel}>Phương thức:</Text>
                <Text style={[styles.infoValue, {color: '#2196F3', fontWeight: 'bold'}]}>
                    {order.phone.includes('PayPal') ? 'Thanh toán Online (PayPal)' : 'Thanh toán khi nhận hàng (COD)'}
                </Text>
            </View>
        </View>

      </ScrollView>
      <View style={styles.footer}>
         <TouchableOpacity 
            style={[styles.btn, styles.btnOutline]} 
            onPress={() => router.replace('/(root)/(tab)/order')}
         >
             <Text style={[styles.btnText, {color: '#333'}]}>Xem đơn hàng</Text>
         </TouchableOpacity>
         
         <TouchableOpacity 
            style={[styles.btn, styles.btnPrimary]} 
            onPress={() => router.replace('/(root)/(tab)/home')}
         >
             <Text style={[styles.btnText, {color: '#fff'}]}>Tiếp tục mua sắm</Text>
         </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  successHeader: { alignItems: 'center', paddingVertical: 30 },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#4CAF50', justifyContent: 'center', alignItems: 'center', marginBottom: 15, elevation: 5 },
  successTitle: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  successSub: { fontSize: 16, color: '#666', marginTop: 5 },

  receiptCard: {
    backgroundColor: '#fff', marginHorizontal: 20, borderRadius: 16, padding: 20,
    elevation: 4, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 10
  },
  receiptHeader: { alignItems: 'center', marginBottom: 15 },
  receiptTitle: { fontSize: 14, fontWeight: 'bold', color: '#999', letterSpacing: 1 },
  receiptId: { fontSize: 20, fontWeight: 'bold', color: '#333', marginTop: 5 },
  receiptDate: { fontSize: 13, color: '#888', marginTop: 2 },

  dashedLine: { height: 1, borderWidth: 1, borderColor: '#DDD', borderStyle: 'dashed', borderRadius: 1, marginVertical: 15 },

  itemList: {},
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  qty: { width: 30, color: '#666', fontWeight: '600' },
  itemName: { flex: 1, color: '#333' },
  itemPrice: { fontWeight: 'bold', color: '#333' },

  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  totalValue: { fontSize: 22, fontWeight: 'bold', color: '#E91E63' },

  infoSection: { marginTop: 15, backgroundColor: '#F9FAFB', padding: 10, borderRadius: 8 },
  infoLabel: { fontSize: 12, color: '#888', marginBottom: 4 },
  infoValue: { fontSize: 14, color: '#333', fontWeight: '500' },

  footer: { flexDirection: 'row', padding: 20, paddingTop: 10 },
  btn: { flex: 1, padding: 15, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginHorizontal: 5 },
  btnOutline: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ccc' },
  btnPrimary: { backgroundColor: '#6200ea' },
  btnText: { fontWeight: 'bold', fontSize: 15 }
});

export default OrderSuccessScreen;