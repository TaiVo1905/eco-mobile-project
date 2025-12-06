import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import RNPickerSelect from 'react-native-picker-select';

import { getAllOrders, updateOrderStatus } from '@/services/db-service';
import { Order } from '@/constants/types';

interface AdminOrder extends Order {
  username: string;
}

const AdminOrderManagement = () => {
  const router = useRouter();
  
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<AdminOrder[]>([]);
  const [filterType, setFilterType] = useState('all');

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await getAllOrders();
    setOrders(data);
    filterData(data, filterType);
  };

  const handleFilter = (type: string) => {
    setFilterType(type);
    filterData(orders, type);
  };

  const filterData = (source: AdminOrder[], type: string) => {
    if (type === 'all') {
      setFilteredOrders(source);
    } else {
      setFilteredOrders(source.filter(o => o.status === type));
    }
  };

  const openUpdateModal = (order: AdminOrder) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setModalVisible(true);
  };

  const handleUpdate = async () => {
    if (!selectedOrder) return;
    
    if (selectedOrder.status === newStatus) {
        setModalVisible(false);
        return;
    }

    const success = await updateOrderStatus(selectedOrder.id, newStatus);
    if (success) {
      Alert.alert("Thành công", `Đơn hàng #${selectedOrder.id} đã chuyển sang: ${newStatus.toUpperCase()}`);
      setModalVisible(false);
      loadData();
    } else {
      Alert.alert("Lỗi", "Cập nhật thất bại");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return { bg: '#FFF3E0', text: '#FF9800' };
      case 'completed': return { bg: '#E8F5E9', text: '#4CAF50' };
      case 'cancelled': return { bg: '#FFEBEE', text: '#F44336' };
      default: return { bg: '#F5F5F5', text: '#999' };
    }
  };

  const getStatusLabel = (status: string) => {
     switch (status) {
        case 'pending': return 'Đang xử lý';
        case 'completed': return 'Hoàn thành';
        case 'cancelled': return 'Đã hủy';
        default: return status;
     }
  };

  const renderItem = ({ item }: { item: AdminOrder }) => {
    const statusStyle = getStatusColor(item.status);
    
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
            <Text style={styles.orderId}>#{item.id}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                <Text style={[styles.statusText, { color: statusStyle.text }]}>
                    {getStatusLabel(item.status)}
                </Text>
            </View>
        </View>

        <View style={styles.cardBody}>
            <View style={styles.row}>
                <Ionicons name="person-outline" size={16} color="#666" />
                <Text style={styles.infoText}>Khách: <Text style={{fontWeight: 'bold'}}>{item.username || 'Unknown'}</Text></Text>
            </View>
            <View style={styles.row}>
                <Ionicons name="calendar-outline" size={16} color="#666" />
                <Text style={styles.infoText}>{new Date(item.orderDate).toLocaleString()}</Text>
            </View>
            <View style={styles.row}>
                <Ionicons name="cash-outline" size={16} color="#666" />
                <Text style={styles.totalPrice}>{item.totalPrice.toLocaleString()} đ</Text>
            </View>
            <View style={styles.row}>
                <Ionicons name="location-outline" size={16} color="#666" />
                <Text style={[styles.infoText, {fontStyle: 'italic', fontSize: 13}]}>{item.address} - {item.phone}</Text>
            </View>
        </View>

        <View style={styles.cardFooter}>
             <TouchableOpacity 
                style={styles.actionBtn} 
                onPress={() => openUpdateModal(item)}
             >
                <Ionicons name="create-outline" size={18} color="#2196F3" />
                <Text style={styles.actionText}>Cập nhật trạng thái</Text>
             </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color="#333" /></TouchableOpacity>
        <Text style={styles.headerTitle}>Quản lý Đơn hàng</Text>
        <View style={{width: 24}}/>
      </View>

      <View style={styles.filterContainer}>
          {['all', 'pending', 'completed', 'cancelled'].map((type) => (
             <TouchableOpacity 
                key={type}
                style={[styles.filterTab, filterType === type && styles.filterTabActive]}
                onPress={() => handleFilter(type)}
             >
                <Text style={[styles.filterText, filterType === type && styles.filterTextActive]}>
                    {type === 'all' ? 'Tất cả' : getStatusLabel(type)}
                </Text>
             </TouchableOpacity>
          ))}
      </View>

      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={styles.emptyText}>Không có đơn hàng nào.</Text>}
      />

      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Cập nhật đơn #{selectedOrder?.id}</Text>
                    <TouchableOpacity onPress={() => setModalVisible(false)}>
                        <Ionicons name="close" size={24} color="#333" />
                    </TouchableOpacity>
                </View>

                <Text style={styles.label}>Chọn trạng thái mới:</Text>
                <View style={styles.pickerContainer}>
                    <RNPickerSelect
                        onValueChange={(value) => setNewStatus(value)}
                        items={[
                            { label: 'Đang xử lý (Pending)', value: 'pending' },
                            { label: 'Hoàn thành (Completed)', value: 'completed' },
                            { label: 'Đã hủy (Cancelled)', value: 'cancelled' },
                        ]}
                        value={newStatus}
                        style={pickerSelectStyles}
                        useNativeAndroidPickerStyle={false}
                    />
                </View>

                <TouchableOpacity style={styles.saveBtn} onPress={handleUpdate}>
                    <Text style={styles.saveBtnText}>LƯU THAY ĐỔI</Text>
                </TouchableOpacity>
            </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: '#fff', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  
  filterContainer: { flexDirection: 'row', padding: 10, backgroundColor: '#fff', marginBottom: 10 },
  filterTab: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, marginRight: 8, backgroundColor: '#F0F0F0' },
  filterTabActive: { backgroundColor: '#6200ea' },
  filterText: { fontSize: 13, color: '#666' },
  filterTextActive: { color: '#fff', fontWeight: 'bold' },

  listContent: { padding: 15, paddingBottom: 100 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999' },

  card: { backgroundColor: '#fff', borderRadius: 12, marginBottom: 15, padding: 15, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  orderId: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  
  cardBody: { borderTopWidth: 1, borderTopColor: '#EEE', paddingTop: 10, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  infoText: { marginLeft: 8, fontSize: 14, color: '#555' },
  totalPrice: { marginLeft: 8, fontSize: 16, fontWeight: 'bold', color: '#E91E63' },

  cardFooter: { flexDirection: 'row', justifyContent: 'flex-end' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E3F2FD', padding: 8, borderRadius: 8 },
  actionText: { color: '#2196F3', fontWeight: 'bold', marginLeft: 5, fontSize: 13 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 16, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  label: { marginBottom: 10, color: '#666' },
  pickerContainer: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, marginBottom: 20, paddingHorizontal: 10 },
  saveBtn: { backgroundColor: '#6200ea', padding: 15, borderRadius: 10, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: 'bold' }
});

const pickerSelectStyles = StyleSheet.create({
  inputIOS: { fontSize: 16, paddingVertical: 12, paddingHorizontal: 10, color: 'black', paddingRight: 30 },
  inputAndroid: { fontSize: 16, paddingHorizontal: 10, paddingVertical: 8, color: 'black', paddingRight: 30 },
});

export default AdminOrderManagement;