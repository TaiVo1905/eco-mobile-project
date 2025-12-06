import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions, FlatList, Image,
  ListRenderItem,
  RefreshControl,
  StyleSheet, Text,
  TouchableOpacity, View, StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import Header from '@/components/Header';
import CategorySelector from '../../../components/CategorySelector';
import HomeBanner from '../../../components/HomeBanner';

import { Category, Product } from '../../../constants/types';
import { fetchCategories, fetchProducts, initDatabase, resetDatabase } from '../../../services/db-service';
import { getProductImage } from '../../../utils/imageMap';

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 30) / 2;

const HomeScreen = () => {
  const router = useRouter();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("0");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const loadData = async () => {
    try {
      await initDatabase();
      // await resetDatabase();
      const [cats, prods] = await Promise.all([
        fetchCategories(),
        fetchProducts()
      ]);
      setCategories([{ id: 0, name: 'Tất cả' }, ...cats]);
      setProducts(prods);
    } catch (error) {
      console.error("Lỗi load data:", error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, []);

  const filteredProducts = selectedCategory === "0" 
    ? products 
    : products.filter(p => p.categoryId === Number(selectedCategory));

  const renderProduct: ListRenderItem<Product> = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.productCard}
      onPress={() => {
        router.push({
          pathname: "/details",
          params: { 
            id: item.id.toString(),
            name: item.name,
            price: item.price.toString(),
            img: item.img 
          }
        });
      }}
    >
      <Image source={getProductImage(item.img)} style={styles.productImage} />
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.productPrice}>
          {item.price.toLocaleString('vi-VN')} <Text style={{fontSize: 12, textDecorationLine: 'underline'}}>đ</Text>
        </Text>
        
        <View style={styles.cardFooter}>
           <Text style={styles.soldText}>Đã bán 99+</Text>
           <TouchableOpacity style={styles.buyButton}>
             <Ionicons name="cart-outline" size={16} color="#FFF" />
           </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.centerLoading}>
        <ActivityIndicator size="large" color="#6200ea" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.mainContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#6200ea" />
      <View style={styles.fixedHeaderContainer}>
          <Header />
          <TouchableOpacity 
            style={styles.fakeSearchBar} 
            onPress={() => router.push('/search')}
            activeOpacity={0.9}
          >
             <Ionicons name="search" size={20} color="#999" />
             <Text style={styles.fakeSearchText}>Bạn muốn tìm gì hôm nay?</Text>
          </TouchableOpacity>
      </View>
      <FlatList
        style={styles.flatList}
        ListHeaderComponent={() => (
          <View style={{ paddingBottom: 10 }}>
            <HomeBanner/>
            <View style={styles.menuContainer}>
                <MenuButton title="Trang chủ" onPress={() => router.replace('/(root)/(tab)/home')} active />
                <MenuButton title="Danh mục" onPress={() => router.push('/categories')} />
            </View>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Danh mục nổi bật</Text>
                <TouchableOpacity onPress={() => router.push('/categories')}>
                     <Text style={styles.seeMoreText}>Xem tất cả</Text>
                </TouchableOpacity>
            </View>
            <CategorySelector
              categories={categories}
              selectedId={selectedCategory}
              onSelect={setSelectedCategory}
            />
             <View style={styles.sectionHeader}>
                 <Text style={styles.sectionTitle}>Gợi ý cho bạn</Text>
                 <Ionicons name="flame" size={20} color="#FF5722" />
             </View>
          </View>
        )}
        data={filteredProducts}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        renderItem={renderProduct}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#6200ea']} />
        }
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </SafeAreaView>
  );
};

interface MenuButtonProps {
    title: string;
    onPress: () => void;
    active?: boolean;
}



const MenuButton: React.FC<MenuButtonProps> = ({ title, onPress, active }) => (
    <TouchableOpacity
        style={[styles.menuItem, active && styles.menuItemActive]}
        onPress={onPress}
    >
        <Text style={[styles.menuText, active && styles.menuTextActive]}>{title}</Text>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#F2F4F8' },
  centerLoading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  fixedHeaderContainer: {
    backgroundColor: '#6200ea',
    paddingHorizontal: 15,
    paddingBottom: 15,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 5,
    zIndex: 10,
  },
  fakeSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 45,
    marginTop: 10,
    elevation: 2,
  },
  fakeSearchText: {
    color: '#999',
    marginLeft: 10,
    fontSize: 14,
  },

  flatList: { paddingHorizontal: 10, paddingTop: 10 },
  menuContainer: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#FFF', borderRadius: 12, padding: 5, marginVertical: 15, elevation: 2 },
  menuItem: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 },
  menuItemActive: { backgroundColor: '#FEF2F2' },
  menuText: { fontSize: 14, fontWeight: '600', color: '#666' },
  menuTextActive: { color: '#E91E63' },

  sectionHeader: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      marginTop: 10, marginBottom: 10, paddingHorizontal: 5
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginRight: 5 },
  seeMoreText: { color: '#6200ea', fontSize: 13, fontWeight: '600' },

  columnWrapper: { justifyContent: 'space-between' },
  productCard: {
    width: CARD_WIDTH,
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  productImage: { 
      width: '100%', height: CARD_WIDTH, 
      borderTopLeftRadius: 12, borderTopRightRadius: 12, 
      resizeMode: 'cover' 
  },
  productInfo: { padding: 10 },
  productName: { 
      fontSize: 13, fontWeight: '500', color: '#333', 
      marginBottom: 6, height: 36
  },
  productPrice: { fontSize: 16, fontWeight: 'bold', color: '#E91E63' },
  
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  soldText: { fontSize: 10, color: '#999' },
  buyButton: { 
      backgroundColor: '#6200ea', padding: 6, borderRadius: 20,
      shadowColor: "#6200ea", shadowOpacity: 0.3, shadowOffset: {width: 0, height: 2}, elevation: 2
  },
});

export default HomeScreen;