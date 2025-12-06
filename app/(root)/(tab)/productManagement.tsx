import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import RNPickerSelect from 'react-native-picker-select';
import {
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  addProduct,
  Category,
  deleteProduct,
  fetchCategories,
  fetchProducts,
  initDatabase,
  Product,
  searchProductsAdvanced,
  updateProduct,
} from '@/services/db-service';

import { useLocalSearchParams, useRouter } from 'expo-router';
import { getProductImage } from '@/utils/imageMap';


const ProductManagement = () => {
  const router = useRouter();
    const { preSelectedCategoryId } = useLocalSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState<number>(1);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    initDatabase(() => {
      loadCategories();
      loadData();
    });
  }, []);

  const getImageSource = (img: string) => {
    if (!img) return require('@/assets/store_images/hinh1.jpg');
    if (img.startsWith('file://') || img.startsWith('content://') || img.startsWith('http')) {
      return { uri: img };
    }

    const staticImages: Record<string, any> = {
        'hinh1.jpg': require('@/assets/store_images/hinh1.jpg'),
        'hinh2.jpg': require('@/assets/store_images/hinh2.jpg'),
    };
    return staticImages[img] || require('@/assets/store_images/hinh1.jpg');
  };

  const loadCategories = async () => {
    const cats = await fetchCategories();
    setCategories(cats);
  };

  const loadData = async () => {
    const prods = await fetchProducts();
    setProducts(prods.reverse());
  };

const openModalToAdd = () => {
    setEditingId(null);
    setName('');
    setPrice('');

    if (preSelectedCategoryId) {
        setCategoryId(Number(preSelectedCategoryId));
    } else {
        setCategoryId(1);
    }

    setImageUri(null);
    setModalVisible(true);
};

useEffect(() => {
    if (preSelectedCategoryId) {
       openModalToAdd();
    }
}, [preSelectedCategoryId]);

  const openModalToEdit = (item: Product) => {
    setEditingId(item.id);
    setName(item.name);
    setPrice(item.price.toString());
    setCategoryId(item.categoryId);
    setImageUri(item.img);
    setModalVisible(true);
  };

  const handleAddOrUpdate = async () => {
    if (!name.trim() || !price.trim()) {
      Alert.alert("Thiếu thông tin", "Vui lòng nhập tên và giá sản phẩm");
      return;
    }

    const productData = {
      name,
      price: parseFloat(price),
      img: imageUri || 'hinh1.jpg',
      categoryId: categoryId ?? 1,
    };

    try {
      if (editingId !== null) {
        await updateProduct({ id: editingId, ...productData });
      } else {
        await addProduct(productData);
      }
      setModalVisible(false);
      loadData();
    } catch (error) {
      console.error('Error saving product:', error);
      Alert.alert("Lỗi", "Không thể lưu sản phẩm");
    }
  };

  const handleDelete = (id: number) => {
    Alert.alert('Xác nhận xoá', 'Bạn có chắc chắn muốn xóa sản phẩm này?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xóa', style: 'destructive', onPress: async () => {
          await deleteProduct(id);
          loadData();
        } 
      },
    ]);
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Quyền truy cập bị từ chối', 'Ứng dụng cần quyền truy cập ảnh để chọn hình.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && (result as any).assets && (result as any).assets[0]) {
        setImageUri((result as any).assets[0].uri ?? null);
      } else if (!(result as any).canceled && (result as any).uri) {
        setImageUri((result as any).uri ?? null);
      }
    } catch (error) {
      console.error('Image pick error:', error);
      Alert.alert('Lỗi', 'Không thể chọn ảnh');
    }
  };

  const handleSearch = async (keyword: string) => {
    setSearchText(keyword);
    if (keyword.trim() === '') {
      loadData();
    } else {
      const results = await searchProductsAdvanced(keyword, 0, 0, 0);
      setProducts(results.reverse());
    }
  };

  const renderItem = ({ item }: { item: Product }) => (
    <View style={styles.card}>
      <Image source={getProductImage(item.img)} style={styles.cardImage} />
      
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.cardPrice}>{item.price.toLocaleString()} đ</Text>
        <Text style={styles.cardCategory}>
             {categories.find(c => c.id === item.categoryId)?.name || 'Khác'}
        </Text>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => openModalToEdit(item)}>
          <Ionicons name="create-outline" size={22} color="#2196F3" />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, {backgroundColor: '#FFEBEE'}]} onPress={() => handleDelete(item.id)}>
          <Ionicons name="trash-outline" size={22} color="#F44336" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={{padding: 5}}>
            <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
         <Text style={styles.headerTitle}>Quản lý kho hàng</Text>
         <View style={{width: 70}} />
        </View>
         <View style={styles.searchBox}>
            <Ionicons name="search" size={20} color="#999" />
            <TextInput 
                style={styles.searchInput}
                placeholder="Tìm kiếm sản phẩm..."
                value={searchText}
                onChangeText={handleSearch}
            />
            {searchText.length > 0 && (
                <TouchableOpacity onPress={() => handleSearch('')}>
                    <Ionicons name="close-circle" size={18} color="#999"/>
                </TouchableOpacity>
            )}
         </View>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
            <View style={styles.emptyContainer}>
                <Ionicons name="cube-outline" size={50} color="#ccc" />
                <Text style={styles.emptyText}>Chưa có sản phẩm nào</Text>
            </View>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={openModalToAdd}>
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{editingId ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.imagePickerBtn} onPress={handlePickImage}>
                {imageUri ? (
                    <Image source={getImageSource(imageUri)} style={styles.previewImage} />
                ) : (
                    <View style={styles.placeholderImage}>
                        <Ionicons name="camera-outline" size={40} color="#6200ea" />
                        <Text style={{color: '#6200ea', marginTop: 5}}>Chọn ảnh</Text>
                    </View>
                )}
            </TouchableOpacity>

            <Text style={styles.label}>Tên sản phẩm</Text>
            <TextInput style={styles.input} placeholder="Nhập tên..." value={name} onChangeText={setName} />

            <Text style={styles.label}>Giá bán (VNĐ)</Text>
            <TextInput style={styles.input} placeholder="0" keyboardType="numeric" value={price} onChangeText={setPrice} />

            <Text style={styles.label}>Danh mục</Text>
            <View style={styles.pickerContainer}>
                <RNPickerSelect
                    onValueChange={(value) => setCategoryId(value)}
                    items={categories.map((c) => ({ label: c.name, value: c.id }))}
                    value={categoryId}
                    
                    placeholder={{ label: "Chọn danh mục...", value: null }}
                    
                    style={pickerSelectStyles}
                    
                    useNativeAndroidPickerStyle={false}
                    
                    Icon={() => {
                        return <Ionicons name="chevron-down" size={24} color="gray" style={{marginTop: 12, marginRight: 10}} />;
                    }}
                />
            </View>
            <TouchableOpacity style={styles.submitBtn} onPress={handleAddOrUpdate}>
                <Text style={styles.submitBtnText}>{editingId ? 'LƯU THAY ĐỔI' : 'THÊM MỚI'}</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  
  headerContainer: { padding: 20, backgroundColor: '#fff', paddingBottom: 15 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#EEE'
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  searchBox: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F2F5', 
    borderRadius: 12, paddingHorizontal: 12, height: 46 
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16, color: '#333' },

  listContent: { padding: 15, paddingBottom: 100 },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { marginTop: 10, color: '#999', fontSize: 16 },

  card: {
    flexDirection: 'row', backgroundColor: '#fff', borderRadius: 16, marginBottom: 12,
    padding: 10, alignItems: 'center',
    height: 150,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 3
  },
  cardImage: { width: 70, height: 70, borderRadius: 12, backgroundColor: '#eee' },
  cardContent: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 4 },
  cardPrice: { fontSize: 15, fontWeight: 'bold', color: '#E91E63' },
  cardCategory: { fontSize: 12, color: '#888', marginTop: 2 },
  
  cardActions: { flexDirection: 'column', justifyContent: 'space-between', height: '100%', paddingLeft: 5 },
  actionBtn: { padding: 8, borderRadius: 8, backgroundColor: '#E3F2FD', marginBottom: 5 },

  fab: {
    position: 'absolute', right: 20, bottom: 30,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#6200ea',
    justifyContent: 'center', alignItems: 'center',
    elevation: 6, shadowColor: "#6200ea", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4
  },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, maxHeight: '90%'
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  
  imagePickerBtn: { alignSelf: 'center', marginBottom: 20 },
  previewImage: { width: 120, height: 120, borderRadius: 16, borderWidth: 1, borderColor: '#eee' },
  placeholderImage: { width: 120, height: 120, borderRadius: 16, backgroundColor: '#F3E5F5', justifyContent: 'center', alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#6200ea' },

  label: { fontSize: 14, fontWeight: '600', color: '#555', marginBottom: 8, marginTop: 10 },
  input: {
    backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 12,
    paddingHorizontal: 15, height: 50, fontSize: 16, color: '#333'
  },
  pickerContainer: {
    marginTop: 5,
    marginBottom: 15,
  },
  submitBtn: {
    backgroundColor: '#6200ea', borderRadius: 12, height: 54,
    justifyContent: 'center', alignItems: 'center', marginTop: 30, marginBottom: 10,
    shadowColor: "#6200ea", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5
  },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 }
});

const pickerSelectStyles = StyleSheet.create({
  inputIOS: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    color: 'black',
    paddingRight: 30, 
    backgroundColor: '#F9FAFB',
    height: 50,
  },
  inputAndroid: {
    fontSize: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    color: 'black',
    paddingRight: 30,
    backgroundColor: '#F9FAFB',
    height: 50,
  },
  placeholder: {
    color: '#999',
  },
});

export default ProductManagement;