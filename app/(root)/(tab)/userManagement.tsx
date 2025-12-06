import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RNPickerSelect from 'react-native-picker-select';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  fetchUsers,
  deleteUser,
  updateUser,
  User
} from '@/services/db-service';
import { useRouter } from 'expo-router';

const userManagement = () => {
  const router = useRouter();
  
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchText, setSearchText] = useState('');
  
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newRole, setNewRole] = useState<string>('user');
  const [currentLoggedInUser, setCurrentLoggedInUser] = useState<string>('');

  useEffect(() => {
    loadData();
    getCurrentUser();
  }, []);

  const getCurrentUser = async () => {
    const json = await AsyncStorage.getItem('loggedInUser');
    if (json) {
      const u = JSON.parse(json);
      setCurrentLoggedInUser(u.username);
    }
  };

  const loadData = async () => {
    const data = await fetchUsers();
    setUsers(data);
    setFilteredUsers(data);
  };

  const handleSearch = (text: string) => {
    setSearchText(text);
    if (text.trim() === '') {
      setFilteredUsers(users);
    } else {
      const result = users.filter(u => 
        u.username.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredUsers(result);
    }
  };

  const handleDelete = (user: User) => {
    if (user.username === currentLoggedInUser) {
        Alert.alert("Cảnh báo", "Bạn không thể xóa tài khoản đang đăng nhập!");
        return;
    }
    if (user.username === 'admin') {
        Alert.alert("Cảnh báo", "Không thể xóa Super Admin!");
        return;
    }

    Alert.alert('Xác nhận xoá', `Bạn có chắc muốn xóa người dùng "${user.username}"?`, [
      { text: 'Hủy', style: 'cancel' },
      { 
        text: 'Xóa', 
        style: 'destructive', 
        onPress: async () => {
          await deleteUser(user.id);
          loadData();
        } 
      },
    ]);
  };

  const openEditModal = (user: User) => {
    setSelectedUser(user);
    setNewRole(user.role);
    setModalVisible(true);
  };

  const handleUpdateRole = async () => {
    if (!selectedUser) return;

    try {
      await updateUser({
        ...selectedUser,
        role: newRole
      });
      
      setModalVisible(false);
      Alert.alert("Thành công", `Đã cập nhật quyền cho user ${selectedUser.username}`);
      loadData();
    } catch (error) {
      console.error(error);
      Alert.alert("Lỗi", "Cập nhật thất bại");
    }
  };
  const renderItem = ({ item }: { item: User }) => {
    const isAdmin = item.role === 'admin';
    
    return (
      <View style={styles.card}>
        <View style={styles.leftSection}>
            <View style={[styles.avatarContainer, isAdmin ? styles.avatarAdmin : styles.avatarUser]}>
                <Ionicons name={isAdmin ? "shield-checkmark" : "person"} size={24} color="#FFF" />
            </View>
            <View>
                <Text style={styles.username}>{item.username}</Text>
                <View style={[styles.roleBadge, isAdmin ? styles.badgeAdmin : styles.badgeUser]}>
                    <Text style={[styles.roleText, isAdmin ? {color: '#C62828'} : {color: '#1565C0'}]}>
                        {item.role.toUpperCase()}
                    </Text>
                </View>
            </View>
        </View>
        <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.editBtn} onPress={() => openEditModal(item)}>
                <Ionicons name="options-outline" size={22} color="#6200ea" />
            </TouchableOpacity>
            {(item.username !== 'admin' && item.username !== currentLoggedInUser) && (
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item)}>
                    <Ionicons name="trash-outline" size={22} color="#F44336" />
                </TouchableOpacity>
            )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.push("/(root)/(tab)/dashboard")} style={{padding: 5}}>
                      <Ionicons name="arrow-back" size={24} color="#333" />
                  </TouchableOpacity>
          <Text style={styles.headerTitle}>Quản lý thành viên</Text>
          <View style={{width: 70}} />
        </View>
         <Text style={styles.headerSubtitle}>Tổng số: {users.length} users</Text>
         <View style={styles.searchBox}>
            <Ionicons name="search" size={20} color="#999" />
            <TextInput 
                style={styles.searchInput}
                placeholder="Tìm theo tên đăng nhập..."
                value={searchText}
                onChangeText={handleSearch}
            />
         </View>
      </View>
      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Không tìm thấy thành viên nào</Text>
            </View>
        }
      />
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Phân quyền thành viên</Text>
                    <TouchableOpacity onPress={() => setModalVisible(false)}>
                        <Ionicons name="close" size={24} color="#666"/>
                    </TouchableOpacity>
                </View>

                <View style={styles.userInfoPreview}>
                    <Text style={styles.label}>Tài khoản:</Text>
                    <Text style={styles.value}>{selectedUser?.username}</Text>
                </View>

                <Text style={[styles.label, {marginTop: 15}]}>Chọn vai trò mới:</Text>
                <View style={styles.pickerContainer}>
                    <RNPickerSelect
                        onValueChange={(value) => {
                            if (value) setNewRole(value);
                        }}
                        
                        items={[
                            { label: 'Người dùng (User)', value: 'user' },
                            { label: 'Quản trị viên (Admin)', value: 'admin' },
                        ]}
                        
                        value={newRole}
                        placeholder={{ label: 'Chọn vai trò...', value: null }}
                        
                        style={pickerSelectStyles}
                        useNativeAndroidPickerStyle={false} 
                        Icon={() => {
                            return <Ionicons name="chevron-down" size={24} color="gray" style={{marginTop: 12, marginRight: 10}} />;
                        }}
                    />
                </View>

                <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateRole}>
                    <Text style={styles.saveBtnText}>CẬP NHẬT QUYỀN</Text>
                </TouchableOpacity>
            </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  
  headerContainer: { padding: 20, backgroundColor: '#fff', paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: '#EEE' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#EEE'
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  headerSubtitle: { fontSize: 14, color: '#666', marginBottom: 15, marginTop: 5 },
  searchBox: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F2F5', 
    borderRadius: 12, paddingHorizontal: 12, height: 46 
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16, color: '#333' },

  listContent: { padding: 15 },
  
  card: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 16, marginBottom: 12, padding: 15,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2
  },
  leftSection: { flexDirection: 'row', alignItems: 'center' },
  
  avatarContainer: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  avatarAdmin: { backgroundColor: '#FF5252' },
  avatarUser: { backgroundColor: '#42A5F5' },
  
  username: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  
  roleBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, alignSelf: 'flex-start' },
  badgeAdmin: { backgroundColor: '#FFEBEE' },
  badgeUser: { backgroundColor: '#E3F2FD' },
  roleText: { fontSize: 11, fontWeight: 'bold' },

  actionButtons: { flexDirection: 'row' },
  editBtn: { padding: 8, backgroundColor: '#EDE7F6', borderRadius: 8, marginRight: 8 },
  deleteBtn: { padding: 8, backgroundColor: '#FFEBEE', borderRadius: 8 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 16, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  
  userInfoPreview: { flexDirection: 'row', alignItems: 'center', padding: 10, backgroundColor: '#F5F5F5', borderRadius: 8 },
  label: { fontSize: 14, color: '#666', marginRight: 10 },
  value: { fontSize: 16, fontWeight: 'bold', color: '#333' },

  pickerContainer: {
    borderWidth: 0,
    marginTop: 10,
    marginBottom: 20,
    width: '100%',
  },
  saveBtn: { backgroundColor: '#6200ea', borderRadius: 10, height: 50, justifyContent: 'center', alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#888', fontSize: 16 }
});

const pickerSelectStyles = StyleSheet.create({
  inputIOS: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    color: 'black',
    paddingRight: 30,
    backgroundColor: '#fff',
    height: 50,
  },
  inputAndroid: {
    fontSize: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    color: 'black',
    paddingRight: 30,
    backgroundColor: '#fff',
    height: 50,
  },
  placeholder: {
    color: '#999',
    fontSize: 16,
  },
});

export default userManagement;