import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import CategorySelector from "../../components/CategorySelector";
import { categories, products } from "./(tab)/home";
const CategoryPage = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  // state để lưu danh mục đang chọn
  const [selectedCategory, setSelectedCategory] = useState(id);

  // đồng bộ với URL khi người dùng back/forward
  useEffect(() => {
    if (id !== selectedCategory) {
      setSelectedCategory(id);
    }
  }, [id]);

  // lọc sản phẩm theo category
  const filtered =
    selectedCategory === '1'
      ? products
      : products.filter((p) => p.categoryId === selectedCategory);

  const categoryName =
    categories.find((c) => c.id === selectedCategory)?.name || "Danh mục";

  return (
    <View style={styles.container}>
      
      {/* --- Category Selector ở đầu trang --- */}
      <CategorySelector
        categories={categories}
        selectedId={String(selectedCategory)}
        onSelect={(catId) => {
          setSelectedCategory(catId);
          router.push({
            pathname: "/categories",
            params: { id: catId },
          });
        }}
      />

      <Text style={styles.title}>{categoryName}</Text>

      {/* --- Danh sách sản phẩm --- */}
      <FlatList
        data={filtered}
        numColumns={2}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: "/details",
                params: { id: item.id },
              })
            }
          >
            <Image style={styles.image} source={item.image} />
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.price}>{item.price}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAFA" },
  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginVertical: 15,
    color: "#E91E63",
  },
  card: {
    flex: 1,
    margin: 8,
    backgroundColor: "#FFF",
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    elevation: 3,
  },
  image: { width: 100, height: 100, borderRadius: 10, marginBottom: 10 },
  name: { fontSize: 15, fontWeight: "600", marginBottom: 4, textAlign: "center" },
  price: { fontSize: 14, color: "#E91E63" },
});

export default CategoryPage;
