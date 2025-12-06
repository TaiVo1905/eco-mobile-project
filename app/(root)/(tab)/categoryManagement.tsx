import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  fetchCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  Category
} from '@/services/db-service';

const categoryManagement = () => {
  const router = useRouter();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await fetchCategories();
    setCategories(data);
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setCategoryName('');
    setModalVisible(true);
  };

  const handleOpenEdit = (item: Category) => {
    setEditingId(item.id);
    setCategoryName(item.name);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!categoryName.trim()) {
      Alert.alert("Lỗi", "Tên loại không được để trống");
      return;
    }

    let success = false;
    if (editingId) {
      success = await updateCategory(editingId, categoryName);
    } else {
      success = await addCategory(categoryName);
    }

    if (success) {
      setModalVisible(false);
      loadData();
    } else {
      Alert.alert("Lỗi", "Không thể lưu dữ liệu");
    }
  };

  const handleDelete = (id: number) => {
    if (id === 1) {
        Alert.alert("Thông báo", "Không thể xóa danh mục mặc định.");
        return;
    }

    Alert.alert('Xác nhận', 'Bạn có chắc muốn xóa loại này? Các sản phẩm thuộc loại này sẽ bị mất danh mục.', [
      { text: 'Hủy', style: 'cancel' },
      { 
        text: 'Xóa', 
        style: 'destructive', 
        onPress: async () => {
          await deleteCategory(id);
          loadData();
        } 
      },
    ]);
  };

  const handleAddProductForCategory = (categoryId: number) => {
    router.push({
        pathname: './productManagement',
        params: { preSelectedCategoryId: categoryId }
    });
  };

  const renderItem = ({ item }: { item: Category }) => (
    <View style={styles.card}>
      <View style={styles.infoContainer}>
        <View style={styles.iconBox}>
            <Ionicons name="grid-outline" size={24} color="#FF9800" />
        </View>
        <Text style={styles.categoryName}>{item.name}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: '#E8F5E9' }]} 
            onPress={() => handleAddProductForCategory(item.id)}
            >
            <Ionicons name="add-circle" size={22} color="#4CAF50" />
        </TouchableOpacity>

        <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: '#E3F2FD' }]} 
            onPress={() => handleOpenEdit(item)}
        >
          <Ionicons name="create-outline" size={22} color="#2196F3" />
        </TouchableOpacity>

        <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: '#FFEBEE' }]} 
            onPress={() => handleDelete(item.id)}
        >
          <Ionicons name="trash-outline" size={22} color="#F44336" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={{padding: 5}}>
            <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Quản lý Loại sản phẩm</Text>
        <View style={{width: 30}} />
      </View>

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
      />

      <TouchableOpacity style={styles.fab} onPress={handleOpenAdd}>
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
                <Text style={styles.modalTitle}>
                    {editingId ? 'Đổi tên danh mục' : 'Thêm danh mục mới'}
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
            </View>

            <Text style={styles.label}>Tên danh mục:</Text>
            <TextInput 
                style={styles.input} 
                placeholder="Ví dụ: Áo khoác, Giày da..." 
                value={categoryName}
                onChangeText={setCategoryName}
                autoFocus
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>LƯU LẠI</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  header: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
    padding: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#EEE'
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  listContent: { padding: 15, paddingBottom: 100 },

  card: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 12, padding: 15, marginBottom: 10,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2
  },
  infoContainer: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconBox: { 
    width: 40, height: 40, borderRadius: 8, backgroundColor: '#FFF3E0', 
    justifyContent: 'center', alignItems: 'center', marginRight: 12 
  },
  categoryName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: { padding: 8, borderRadius: 8 },

  fab: {
    position: 'absolute', right: 20, bottom: 30,
    width: 56, height: 56, borderRadius: 28, backgroundColor: '#FF9800',
    justifyContent: 'center', alignItems: 'center', elevation: 6
  },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 16, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  
  label: { marginBottom: 8, color: '#666', fontWeight: '600' },
  input: { 
    borderWidth: 1, borderColor: '#DDD', borderRadius: 8, 
    padding: 12, fontSize: 16, marginBottom: 20, backgroundColor: '#FAFAFA' 
  },
  saveBtn: { backgroundColor: '#FF9800', borderRadius: 8, padding: 15, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});

export default categoryManagement;