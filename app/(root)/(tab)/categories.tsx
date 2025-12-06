import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, ListRenderItem } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Category, Product } from "@/constants/types";
import { fetchCategories, fetchProductsByCategory, fetchProducts } from "@/services/db-service";
import { getProductImage } from "@/utils/imageMap";
import CategorySelector from "@/components/CategorySelector";

const CategoryPage = () => {
  const router = useRouter();
  const params = useLocalSearchParams();

  const initialId = Array.isArray(params.id) ? params.id[0] : params.id; 

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialId || "0");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadPageData = async () => {
      setIsLoading(true);
      try {
        const cats = await fetchCategories();
        setCategories([{ id: 0, name: 'Tất cả' }, ...cats]);

        let prods: Product[] = [];
        if (selectedCategory === "0") {
            prods = await fetchProducts();
        } else {
            prods = await fetchProductsByCategory(Number(selectedCategory));
        }
        setProducts(prods);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPageData();
  }, [selectedCategory]);

  const renderItem: ListRenderItem<Product> = ({ item }) => (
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
      <Image style={styles.image} source={getProductImage(item.img)} />
      <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.price}>{item.price.toLocaleString('vi-VN')} đ</Text>
      </View>
    </TouchableOpacity>
  );

  const currentCatName = categories.find(c => c.id.toString() === selectedCategory)?.name || "Sản phẩm";

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
         <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>←</Text>
         </TouchableOpacity>
         <Text style={styles.headerTitle}>{currentCatName}</Text>
         <View style={{width: 30}} /> 
      </View>

      <View style={{marginBottom: 10}}>
        <CategorySelector
            categories={categories}
            selectedId={selectedCategory}
            onSelect={setSelectedCategory}
        />
      </View>

      {isLoading ? (
          <ActivityIndicator size="large" color="#E91E63" style={{marginTop: 50}}/>
      ) : (
          <FlatList
            data={products}
            numColumns={2}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={{ padding: 5 }}
            ListEmptyComponent={<Text style={styles.emptyText}>Không có sản phẩm nào</Text>}
          />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  // ... Styles cũ
  container: { flex: 1, backgroundColor: "#F5F7FA" },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, backgroundColor: '#fff'},
  backBtn: { padding: 5 },
  backText: { fontSize: 24, color: '#333' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#E91E63' },
  card: { flex: 1, margin: 6, backgroundColor: "#FFF", borderRadius: 12, padding: 8, alignItems: "center", elevation: 2 },
  image: { width: '100%', height: 120, borderRadius: 8, marginBottom: 8, resizeMode: 'contain' },
  info: { alignItems: 'center', width: '100%' },
  name: { fontSize: 14, fontWeight: "600", color: '#333', textAlign: "center" },
  price: { fontSize: 14, fontWeight: 'bold', color: "#E91E63", marginTop: 4 },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#888' }
});

export default CategoryPage;