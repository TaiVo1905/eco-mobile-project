import { useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { products } from './(tab)/home';
import { SafeAreaView } from 'react-native-safe-area-context';
import CategorySelector from '../../components/CategorySelector';
import { categories } from './(tab)/home';

const DetailsScreen = () => {
  const params = useLocalSearchParams(); 
  const { id, name, price, image } = products[Number(params.id) - 1];
  const [selectedCategory, setSelectedCategory] = useState("1");

  return (
    <SafeAreaView style={styles.container}>
  <Text style={styles.title}>Chi Tiết Sản Phẩm</Text>

  <Image source={image} style={styles.productImage} />

  <View style={styles.card}>
    <Text style={styles.label}>Mã sản phẩm</Text>
    <Text style={styles.value}>{id}</Text>

    <Text style={styles.label}>Tên sản phẩm</Text>
    <Text style={styles.value}>{name}</Text>

    <Text style={styles.label}>Giá bán</Text>
    <Text style={styles.value}>{price}</Text>
  </View>

  <View style={styles.categoryWrapper}>
    <Text style={styles.categoryTitle}>Danh mục liên quan</Text>

    <CategorySelector
      categories={categories}
      selectedId={selectedCategory}
      onSelect={setSelectedCategory}
    />
  </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#E91E63',
    textAlign: 'center',
    marginBottom: 15,
  },

  productImage: {
    width: '100%',
    height: 300,
    borderRadius: 16,
    resizeMode: 'cover',
    backgroundColor: '#FFF',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    marginBottom: 25,
  },

  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#777',
    marginTop: 10,
  },

  value: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
    marginTop: 3,
  },

  categoryWrapper: {
    marginTop: 10,
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },

  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 10,
  },
});



export default DetailsScreen;