import { useRouter } from 'expo-router';
import React from 'react';
import { Dimensions } from 'react-native';
import { FlatList, Image, ImageSourcePropType, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Product } from '../../../constants/Product';

import CategorySelector, { Category } from '../../../components/CategorySelector';


const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 40) / 2;

import { useState } from 'react';

export const categories: Category[] = [
  { id: '1', name: 'Tất cả' },
  { id: '2', name: 'Áo quần' },
  { id: '3', name: 'Giày dép' },
  { id: '4', name: 'Phụ kiện' },
  { id: '5', name: 'Công nghệ' },
];



// Mảng chứa các hình ảnh sản phẩm
const productImages: ImageSourcePropType[] = [
  require('../../../assets/book_images/hinh1.jpg'),
  require('../../../assets/book_images/hinh2.jpg'),
    require('../../../assets/book_images/hinh3.jpg'),
    require('../../../assets/book_images/hinh4.jpg'),
];

// Danh sách sản phẩm với hình ảnh ngẫu nhiên
export const products: Product[] = [
    { id: '1', name: 'Áo Thun Nam', price: '200.000đ', categoryId: '2', image: productImages[Math.floor(Math.random() * productImages.length)] },
    { id: '2', name: 'Giày Sneakers', price: '1.200.000đ', categoryId: '3', image: productImages[Math.floor(Math.random() * productImages.length)] },
    { id: '3', name: 'Đồng Hồ Thông Minh', price: '3.500.000đ', categoryId: '5', image: productImages[Math.floor(Math.random() * productImages.length)] },
    { id: '4', name: 'Túi Xách Nữ', price: '850.000đ', categoryId: '4', image: productImages[Math.floor(Math.random() * productImages.length)] },
    { id: '5', name: 'Balo Laptop', price: '500.000đ', categoryId: '4', image: productImages[Math.floor(Math.random() * productImages.length)] },
    { id: '6', name: 'Mũ Lưỡi Trai', price: '150.000đ', categoryId: '4', image: productImages[Math.floor(Math.random() * productImages.length)] },
    { id: '7', name: 'Kính Mát', price: '900.000đ', categoryId: '4', image: productImages[Math.floor(Math.random() * productImages.length)] },
    { id: '8', name: 'Áo Khoác Gió', price: '650.000đ', categoryId: '2', image: productImages[Math.floor(Math.random() * productImages.length)] },
];

const HomeScreen = () => {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState("1");

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      onPress={() => {
        router.push({
          pathname: "/details",
          params: { 
            id: item.id
          }
        });
      }}
    >
      <View style={styles.productCard}>
         {/* Image xử lý sau */}
         <Image source={item.image} style={styles.productImage} />
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productPrice}>{item.price}</Text>
        <TouchableOpacity style={styles.buyButton}>
          <Text style={styles.buyButtonText}>Mua Ngay</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* ... Giữ nguyên UI Banner, Header ... */}
      {/* Banner */}
      <Image source={require('../../../assets/book_images/banner.jpg')} style={styles.banner} />
      {/* <Header/> */}
      {/* Menu ngang */}
      <View style={styles.menuContainer}>
        <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(root)/(tab)/home')}>
          <Text style={styles.menuText}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(root)/about')}>
          <Text style={styles.menuText}>Giới thiệu</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(root)/categories')}>
          <Text style={styles.menuText}>Danh mục sản phẩm</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.welcomeText}>Chào mừng đến với cửa hàng Expo Router!</Text>
      <CategorySelector
        categories={categories}
        selectedId={selectedCategory}
        onSelect={setSelectedCategory}
      />
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={renderProduct}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 10,
  },

  banner: { 
    width: '100%', 
    height: 140, 
    resizeMode: 'cover', 
    borderRadius: 12,
    marginTop: 10,
  },

  menuContainer: { 
    flexDirection: 'row', 
    justifyContent: 'space-around', 
    paddingVertical: 12, 
    backgroundColor: '#FFF',
    marginVertical: 10,
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },

  menuItem: { 
    paddingVertical: 6,
    paddingHorizontal: 12,
  },

  menuText: { 
    fontSize: 16, 
    fontWeight: '600',
    color: '#333',
  },

  welcomeText: { 
    textAlign: 'center', 
    fontSize: 20, 
    fontWeight: '700', 
    marginVertical: 15, 
    color: '#E91E63',
  },

  productCard: {
  width: CARD_WIDTH,
  backgroundColor: '#FFF',
  borderRadius: 14,
  alignItems: 'center',
  paddingVertical: 15,
  marginBottom: 15,
  marginHorizontal: 8,
  shadowColor: '#000',
  shadowOpacity: 0.1,
  shadowRadius: 8,
  elevation: 4,
},

productImage: {
  width: CARD_WIDTH - 30,
  height: CARD_WIDTH - 30,
  borderRadius: 12,
  marginBottom: 10,
},
productName: {
  fontSize: 16,
  fontWeight: '600',
  color: '#333',
  textAlign: 'center',
},
productPrice: {
  fontSize: 14,
  fontWeight: '500',
  color: '#E91E63',
  marginTop: 6,
},
buyButton: {
  marginTop: 10,
  backgroundColor: '#E91E63',
  paddingVertical: 8,
  paddingHorizontal: 20,
  borderRadius: 20,
},
buyButtonText: {
  color: '#FFF',
  fontSize: 14,
  fontWeight: '600',
}
});


export default HomeScreen;