import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { updateUserInfo } from '@/services/db-service';
import { useRouter } from 'expo-router';

const ProfileScreen = () => {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [username, setUsername] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const json = await AsyncStorage.getItem('loggedInUser');
    if (json) {
       const u = JSON.parse(json);
       setUser(u);
       setUsername(u.username);
    }
  };

  const handleLogout = async () => {
     await AsyncStorage.removeItem('loggedInUser');
     router.replace('/login');
  };

  const handleSave = async () => {
    if(!user) return;
    try {
        await updateUserInfo(user.id, username);
        const newUser = { ...user, username };
        await AsyncStorage.setItem('loggedInUser', JSON.stringify(newUser));
        setUser(newUser);
        setIsEditing(false);
        Alert.alert("Thành công", "Cập nhật thông tin thành công");
    } catch (e) {
        Alert.alert("Lỗi", "Không thể cập nhật");
    }
  };

  if(!user) return <View style={styles.container}><Text>Vui lòng đăng nhập</Text></View>;

  return (
    <View style={styles.container}>
       <View style={styles.avatar}>
           <Text style={styles.avatarText}>{user.username.charAt(0).toUpperCase()}</Text>
       </View>

       <View style={styles.infoBox}>
           <Text style={styles.label}>Tên đăng nhập / Hiển thị</Text>
           {isEditing ? (
               <TextInput 
                  style={styles.input} 
                  value={username} 
                  onChangeText={setUsername}
               />
           ) : (
               <Text style={styles.value}>{user.username}</Text>
           )}

           <Text style={styles.label}>Vai trò</Text>
           <Text style={styles.value}>{user.role}</Text>
       </View>

       {isEditing ? (
           <TouchableOpacity style={[styles.btn, {backgroundColor: '#4CAF50'}]} onPress={handleSave}>
               <Text style={styles.btnText}>Lưu thay đổi</Text>
           </TouchableOpacity>
       ) : (
           <TouchableOpacity style={[styles.btn, {backgroundColor: '#2196F3'}]} onPress={() => setIsEditing(true)}>
               <Text style={styles.btnText}>Chỉnh sửa thông tin</Text>
           </TouchableOpacity>
       )}

       <TouchableOpacity style={[styles.btn, {backgroundColor: '#fff', borderWidth: 1}]} onPress={() => router.push('/(root)/(tab)/order')}>
           <Text style={[styles.btnText, {color: '#333'}]}>Xem lịch sử đơn hàng</Text>
       </TouchableOpacity>

       <TouchableOpacity style={[styles.btn, {backgroundColor: '#F44336', marginTop: 30}]} onPress={handleLogout}>
           <Text style={styles.btnText}>Đăng xuất</Text>
       </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#F5F7FA', alignItems: 'center' },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#6200ea', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  avatarText: { fontSize: 40, color: '#fff', fontWeight: 'bold' },
  infoBox: { width: '100%', backgroundColor: '#fff', padding: 20, borderRadius: 10, marginBottom: 20 },
  label: { color: '#888', marginBottom: 5 },
  value: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#333' },
  input: { borderBottomWidth: 1, borderColor: '#6200ea', fontSize: 18, marginBottom: 15, paddingVertical: 5 },
  btn: { width: '100%', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 10 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});

export default ProfileScreen;