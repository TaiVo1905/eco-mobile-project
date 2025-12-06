import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, TextInput, Alert, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useCart } from '@/stores/CartContext';
import { getProductImage } from '@/utils/imageMap';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createOrder } from '@/services/db-service';
import { useRouter } from 'expo-router';

import { createPayPalOrder, capturePayPalOrder } from '@/services/paypal-service';
import PayPalModal from '@/components/PayPalModal';

const CartScreen = () => {
  const { cart, updateQuantity, removeFromCart, totalAmount, clearCart } = useCart();
  const router = useRouter();
  
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [user, setUser] = useState<any>(null);

  const [paypalUrl, setPaypalUrl] = useState<string | null>(null);
  const [showPayPal, setShowPayPal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const startPayPalCheckout = async () => {
     if (cart.length === 0) return Alert.alert("Giỏ hàng trống");
     if (!user) return Alert.alert("Vui lòng đăng nhập");
     
     setIsProcessing(true);
     const result = await createPayPalOrder(totalAmount);
     setIsProcessing(false);

     if (result && result.links) {
        const approveLink = result.links.find((link: any) => link.rel === 'approve');
        if (approveLink) {
            setPaypalUrl(approveLink.href);
            setShowPayPal(true);
        }
     } else {
        Alert.alert("Lỗi", "Không thể khởi tạo thanh toán PayPal");
     }
  };
  const handlePayPalSuccess = async (url: string) => {
     setShowPayPal(false);
     const match = url.match(/token=([^&]+)/);
     const orderId = match ? match[1] : null;

     if (orderId) {
         setIsProcessing(true);
         const captureData = await capturePayPalOrder(orderId);
         setIsProcessing(false);

         if (captureData && captureData.status === 'COMPLETED') {
             const newDbOrderId = await createOrder(user.id, cart, totalAmount, address, phone + " (PayPal)");
             
             if (newDbOrderId) {
                 clearCart();
                 router.replace({
                    pathname: '/order-success',
                    params: { orderId: newDbOrderId }
                 });
             }
         } else {
             Alert.alert("Lỗi", "Thanh toán chưa hoàn tất.");
         }
     }
  };

  useEffect(() => {
    AsyncStorage.getItem('loggedInUser').then(data => {
        if(data) setUser(JSON.parse(data));
    });
  }, []);

  const handleCheckout = async () => {
    if (cart.length === 0) return Alert.alert("Giỏ hàng trống");
    if (!user) return Alert.alert("Vui lòng đăng nhập để đặt hàng");
    if (!address || !phone) return Alert.alert("Vui lòng nhập địa chỉ và số điện thoại");

    const newOrderId = await createOrder(user.id, cart, totalAmount, address, phone);
    
    if (newOrderId) {
      clearCart();
      router.replace({
        pathname: '/order-success',
        params: { orderId: newOrderId }
      });
    } else {
      Alert.alert("Lỗi", "Đặt hàng thất bại");
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.itemContainer}>
       <Image source={getProductImage(item.img)} style={styles.itemImage} />
       <View style={styles.itemInfo}>
          <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.itemPrice}>{item.price.toLocaleString()} đ</Text>
          
          <View style={styles.qtyContainer}>
             <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity - 1)} style={styles.qtyBtn}>
                <Text>-</Text>
             </TouchableOpacity>
             <Text style={styles.qtyText}>{item.quantity}</Text>
             <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity + 1)} style={styles.qtyBtn}>
                <Text>+</Text>
             </TouchableOpacity>
          </View>
       </View>
       <TouchableOpacity onPress={() => removeFromCart(item.id)} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={24} color="red" />
       </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F5F7FA' }}>
       <View style={styles.header}>
           <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} /></TouchableOpacity>
           <Text style={styles.headerTitle}>Giỏ hàng ({cart.length})</Text>
           <View style={{width: 24}}/>
       </View>

       <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1}}>
       <ScrollView>
          <FlatList
             data={cart}
             renderItem={renderItem}
             scrollEnabled={false}
             ListEmptyComponent={<Text style={styles.emptyText}>Giỏ hàng đang trống</Text>}
          />
          
          {cart.length > 0 && (
             <View style={styles.checkoutForm}>
                <Text style={styles.sectionTitle}>Thông tin giao hàng</Text>
                <TextInput 
                   style={styles.input} placeholder="Số điện thoại" keyboardType="phone-pad"
                   value={phone} onChangeText={setPhone}
                />
                <TextInput 
                   style={styles.input} placeholder="Địa chỉ nhận hàng"
                   value={address} onChangeText={setAddress}
                />
             </View>
          )}
       </ScrollView>
       </KeyboardAvoidingView>

       {cart.length > 0 && (
         <>
           <View style={styles.footer}>
               <TouchableOpacity style={[styles.checkoutBtn, {marginBottom: 10}]} onPress={handleCheckout}>
                     <Text style={styles.checkoutText}>THANH TOÁN KHI NHẬN HÀNG</Text>
               </TouchableOpacity>

               <TouchableOpacity 
                  style={[styles.checkoutBtn, {backgroundColor: '#003087'}]} 
                  onPress={startPayPalCheckout}
                  disabled={isProcessing}
               >
                     {isProcessing ? (
                        <ActivityIndicator color="#fff" />
                     ) : (
                        <View style={{flexDirection: 'row', alignItems: 'center'}}>
                           <Ionicons name="card" size={20} color="#fff" style={{marginRight: 8}}/>
                           <Text style={styles.checkoutText}>THANH TOÁN PAYPAL</Text>
                        </View>
                     )}
               </TouchableOpacity>
            </View>
            <PayPalModal 
               visible={showPayPal}
               approvalUrl={paypalUrl}
               onSuccess={handlePayPalSuccess}
               onCancel={() => setShowPayPal(false)}
            />
         </>
       )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  itemContainer: { flexDirection: 'row', backgroundColor: '#fff', margin: 10, padding: 10, borderRadius: 10, alignItems: 'center' },
  itemImage: { width: 70, height: 70, borderRadius: 8 },
  itemInfo: { flex: 1, marginLeft: 15 },
  itemName: { fontSize: 16, fontWeight: '600' },
  itemPrice: { color: '#E91E63', fontWeight: 'bold' },
  qtyContainer: { flexDirection: 'row', marginTop: 5, alignItems: 'center' },
  qtyBtn: { width: 30, height: 30, backgroundColor: '#EEE', alignItems: 'center', justifyContent: 'center', borderRadius: 5 },
  qtyText: { marginHorizontal: 15, fontSize: 16 },
  deleteBtn: { padding: 10 },
  checkoutForm: { backgroundColor: '#fff', margin: 10, padding: 15, borderRadius: 10 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, marginBottom: 10 },
  footer: { backgroundColor: '#fff', padding: 20, borderTopWidth: 1, borderColor: '#eee' },
  checkoutBtn: { backgroundColor: '#E91E63', padding: 15, borderRadius: 10, alignItems: 'center' },
  checkoutText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#888' }
});

export default CartScreen;