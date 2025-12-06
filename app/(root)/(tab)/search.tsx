import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  FlatList, Image, ActivityIndicator, ScrollView, Keyboard 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { fetchCategories, searchProductsAdvanced } from '@/services/db-service';
import { getProductImage } from '@/utils/imageMap';
import { Category, Product } from '@/constants/types';
import CategorySelector from '@/components/CategorySelector';

const SearchScreen = () => {
  const router = useRouter();

  const [keyword, setKeyword] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('0');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  
  useEffect(() => {
    fetchCategories().then((cats) => {
      setCategories([{ id: 0, name: 'Tất cả' }, ...cats]);
    });
    handleSearch();
  }, []);

  const handleSearch = async () => {
    Keyboard.dismiss();
    setIsLoading(true);
    setHasSearched(true);

    try {
      const catId = Number(selectedCategory);
      const min = minPrice ? parseFloat(minPrice) : 0;
      const max = maxPrice ? parseFloat(maxPrice) : 0;

      const result = await searchProductsAdvanced(keyword, catId, min, max);
      setProducts(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderItem = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push({
        pathname: "/details",
        params: { 
            id: item.id.toString(), 
            name: item.name, 
            price: item.price.toString(), 
            img: item.img 
        }
      })}
    >
      <Image source={getProductImage(item.img)} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.price}>{item.price.toLocaleString('vi-VN')} đ</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#666" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm tên sản phẩm..."
            value={keyword}
            onChangeText={setKeyword}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {keyword.length > 0 && (
            <TouchableOpacity onPress={() => setKeyword('')}>
                <Ionicons name="close-circle" size={18} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <View style={styles.filterContainer}>
        <Text style={styles.filterLabel}>Danh mục:</Text>
        <View style={{ height: 50 }}>
            <CategorySelector
                categories={categories}
                selectedId={selectedCategory}
                onSelect={(id) => {
                    setSelectedCategory(id);
                }}
            />
        </View>

        <Text style={styles.filterLabel}>Khoảng giá (VNĐ):</Text>
        <View style={styles.priceRow}>
          <TextInput
            style={styles.priceInput}
            placeholder="Tối thiểu"
            keyboardType="numeric"
            value={minPrice}
            onChangeText={setMinPrice}
          />
          <Text style={{ marginHorizontal: 10 }}>-</Text>
          <TextInput
            style={styles.priceInput}
            placeholder="Tối đa"
            keyboardType="numeric"
            value={maxPrice}
            onChangeText={setMaxPrice}
          />
        </View>

        <TouchableOpacity style={styles.applyButton} onPress={handleSearch}>
          <Text style={styles.applyButtonText}>Áp dụng bộ lọc</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.resultContainer}>
        <Text style={styles.resultCount}>
            Tìm thấy {products.length} sản phẩm
        </Text>

        {isLoading ? (
          <ActivityIndicator size="large" color="#E91E63" style={{ marginTop: 20 }} />
        ) : (
          <FlatList
            data={products}
            numColumns={2}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 20 }}
            ListEmptyComponent={
                hasSearched ? <Text style={styles.emptyText}>Không tìm thấy sản phẩm phù hợp</Text> : null
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  
  header: { 
    flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: '#FFF',
    borderBottomWidth: 1, borderBottomColor: '#EEE'
  },
  backBtn: { marginRight: 10 },
  searchBox: { 
    flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F2F5', 
    paddingHorizontal: 10, borderRadius: 8, height: 40 
  },
  searchInput: { flex: 1, fontSize: 16, color: '#333' },

  filterContainer: { padding: 15, backgroundColor: '#FFF', marginBottom: 10 },
  filterLabel: { fontSize: 14, fontWeight: '600', color: '#555', marginBottom: 8, marginTop: 5 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  priceInput: { 
    flex: 1, borderWidth: 1, borderColor: '#DDD', borderRadius: 8, 
    padding: 10, textAlign: 'center', fontSize: 14 
  },
  applyButton: { 
    backgroundColor: '#E91E63', borderRadius: 8, paddingVertical: 12, alignItems: 'center' 
  },
  applyButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },

  resultContainer: { flex: 1, paddingHorizontal: 10 },
  resultCount: { fontSize: 14, color: '#666', marginBottom: 10, fontStyle: 'italic' },
  emptyText: { textAlign: 'center', marginTop: 30, color: '#888', fontSize: 16 },

  card: { 
    flex: 1, margin: 5, backgroundColor: '#FFF', borderRadius: 10, 
    padding: 8, alignItems: 'center', elevation: 2 
  },
  image: { width: '100%', height: 100, resizeMode: 'contain', marginBottom: 5 },
  info: { alignItems: 'center', width: '100%' },
  name: { fontSize: 13, color: '#333', fontWeight: '600' },
  price: { fontSize: 13, color: '#E91E63', fontWeight: 'bold' }
});

export default SearchScreen;