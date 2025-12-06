import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { Image, StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { getProductImage } from '@/utils/imageMap';
import { fetchCategories } from '@/services/db-service';
import { Category } from '@/constants/types';
import CategorySelector from '@/components/CategorySelector';

import { useCart } from '@/stores/CartContext';

type DetailParams = {
  id: string;
  name: string;
  price: string;
  img: string;
  categoryId?: string;
};

const DetailsScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams<DetailParams>();
  const { id, name, price, img, categoryId } = params;

  const { addToCart, cart } = useCart();

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("1");

  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    fetchCategories().then(cats => setCategories(cats));
  }, []);
  
  const handleAddToCart = () => {
    if (!id) return;
    
    addToCart({
      id: Number(id),
      name: name,
      price: Number(price),
      img: img,
      categoryId: Number(categoryId) || 0
    });

    Alert.alert("Thành công", "Đã thêm sản phẩm vào giỏ hàng!");
  };

  const handleBuyNow = () => {
    if (!id) return;

    addToCart({
      id: Number(id),
      name: name,
      price: Number(price),
      img: img,
      categoryId: Number(categoryId) || 0
    });

    router.push('/cart');
  };

  const displayPrice = price ? Number(price).toLocaleString('vi-VN') : '0';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
             <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Chi tiết sản phẩm</Text>

        <TouchableOpacity onPress={() => router.push('/cart')} style={styles.iconButton}>
             <Ionicons name="cart-outline" size={24} color="#333" />
             {cartItemCount > 0 && (
               <View style={styles.badge}>
                 <Text style={styles.badgeText}>{cartItemCount > 99 ? '99+' : cartItemCount}</Text>
               </View>
             )}
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 100}}>
        <View style={styles.imageContainer}>
            <Image source={getProductImage(img)} style={styles.productImage} />
        </View>

        <View style={styles.detailsContainer}>
            <View style={styles.titleRow}>
               <Text style={styles.productName}>{name}</Text>
               <TouchableOpacity>
                  <Ionicons name="heart-outline" size={24} color="#E91E63" />
               </TouchableOpacity>
            </View>
            
            <Text style={styles.productPrice}>{displayPrice} đ</Text>
            
            <View style={styles.divider} />
            
            <Text style={styles.sectionTitle}>Mô tả sản phẩm</Text>
            <Text style={styles.description}>
                Sản phẩm chính hãng chất lượng cao. Mã sản phẩm #{id}. 
                Thiết kế hiện đại, phù hợp với nhiều phong cách thời trang, mang lại sự thoải mái tối đa cho người sử dụng.
            </Text>

            <View style={styles.infoRow}>
                <Text style={styles.label}>Tình trạng:</Text>
                <Text style={styles.valueStatus}>Còn hàng</Text>
            </View>
            
            <View style={styles.infoRow}>
                <Text style={styles.label}>Vận chuyển:</Text>
                <Text style={styles.valueNormal}>Miễn phí vận chuyển</Text>
            </View>
        </View>

        <View style={styles.relatedContainer}>
            <Text style={styles.sectionTitle}>Sản phẩm tương tự</Text>
            <CategorySelector
                categories={categories}
                selectedId={selectedCategory}
                onSelect={(catId: string) => {
                    setSelectedCategory(catId);
                    router.push({ pathname: '/categories', params: { id: catId }});
                }}
            />
        </View>
      </ScrollView>
      
      <View style={styles.footer}>
        <TouchableOpacity style={styles.addToCartBtn} onPress={handleAddToCart}>
            <Ionicons name="cart-outline" size={20} color="#E91E63" style={{marginRight: 5}} />
            <Text style={styles.addToCartText}>Thêm vào giỏ</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.buyNowBtn} onPress={handleBuyNow}>
            <Text style={styles.buyNowText}>Mua Ngay</Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  
  header: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
    paddingHorizontal: 15, paddingVertical: 10, backgroundColor: '#FFF',
    borderBottomWidth: 1, borderBottomColor: '#F0F0F0'
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  iconButton: { padding: 5, position: 'relative' },
  
  badge: {
    position: 'absolute', top: 0, right: -2,
    backgroundColor: '#E91E63', borderRadius: 10, minWidth: 18, height: 18,
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4
  },
  badgeText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },

  imageContainer: { alignItems: 'center', backgroundColor: '#FAFAFA', paddingVertical: 20 },
  productImage: { width: 300, height: 300, resizeMode: 'contain' },

  detailsContainer: { 
    padding: 20, marginTop: -20, 
    backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30,
    shadowColor: "#000", shadowOffset: {width: 0, height: -3}, shadowOpacity: 0.05, shadowRadius: 5, elevation: 5
  },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  productName: { fontSize: 22, fontWeight: 'bold', color: '#333', marginBottom: 5, flex: 1, marginRight: 10 },
  productPrice: { fontSize: 24, fontWeight: '700', color: '#E91E63', marginBottom: 10 },
  
  divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 15 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: '#333' },
  description: { fontSize: 15, color: '#666', lineHeight: 22, marginBottom: 15 },
  
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  label: { fontSize: 15, color: '#888', marginRight: 10, width: 100 },
  valueStatus: { fontSize: 15, color: '#4CAF50', fontWeight: '600' },
  valueNormal: { fontSize: 15, color: '#333' },

  relatedContainer: { padding: 20, backgroundColor: '#F9FAFB' },

  footer: { 
    position: 'absolute', bottom: 0, left: 0, right: 0, 
    flexDirection: 'row', padding: 15, backgroundColor: '#FFF', 
    borderTopWidth: 1, borderTopColor: '#EEE',
    elevation: 10
  },
  addToCartBtn: { 
    flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#FFF5F7', borderWidth: 1, borderColor: '#E91E63', 
    padding: 14, borderRadius: 12, marginRight: 10 
  },
  addToCartText: { color: '#E91E63', fontWeight: 'bold', fontSize: 16 },
  buyNowBtn: { 
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#E91E63', padding: 15, borderRadius: 12 
  },
  buyNowText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});

export default DetailsScreen;