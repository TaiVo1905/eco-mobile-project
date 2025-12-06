import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  KeyboardAvoidingView, 
  Platform,
  TouchableWithoutFeedback,
  Keyboard
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { addUser } from '../services/db-service';

const SignUpSqlite = () => {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('user');

  const handleSignup = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ thông tin!');
      return;
    }

    try {
      const success = await addUser(username, password, role);
      if (success) {
        Alert.alert('Thành công', 'Tạo tài khoản thành công!', [
          { 
            text: 'Đăng nhập ngay', 
            onPress: () => router.replace('/login')
          },
        ]);
      } else {
        Alert.alert('Thất bại', 'Tên đăng nhập đã tồn tại. Vui lòng chọn tên khác.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Lỗi hệ thống', 'Đã có lỗi xảy ra, vui lòng thử lại sau.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.container}>
            
            <View style={styles.headerContainer}>
              <Text style={styles.title}>Tạo tài khoản</Text>
              <Text style={styles.subtitle}>Đăng ký để bắt đầu mua sắm ngay</Text>
            </View>

            <View style={styles.formContainer}>
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color="#666" style={styles.icon} />
                <TextInput 
                  placeholder="Tên đăng nhập" 
                  style={styles.input} 
                  placeholderTextColor="#999"
                  onChangeText={setUsername} 
                  value={username}
                  autoCapitalize="none" 
                />
              </View>

              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.icon} />
                <TextInput 
                  placeholder="Mật khẩu" 
                  style={styles.input} 
                  placeholderTextColor="#999"
                  secureTextEntry={!showPassword} 
                  onChangeText={setPassword} 
                  value={password} 
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons 
                    name={showPassword ? "eye-off-outline" : "eye-outline"} 
                    size={20} 
                    color="#666" 
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.button} onPress={handleSignup} activeOpacity={0.8}>
                <Text style={styles.buttonText}>ĐĂNG KÝ</Text>
              </TouchableOpacity>

              <View style={styles.loginRedirect}>
                <Text style={styles.textNormal}>Đã có tài khoản? </Text>
                <TouchableOpacity onPress={() => router.push('/login')}>
                  <Text style={styles.linkText}>Đăng nhập ngay</Text>
                </TouchableOpacity> 
              </View>
            </View>

          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    paddingHorizontal: 30 
  },
  headerContainer: {
    marginBottom: 40,
    alignItems: 'center',
  },
  title: { 
    fontSize: 32, 
    fontWeight: 'bold', 
    color: '#333', 
    marginBottom: 10 
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
  },
  formContainer: {
    width: '100%',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
    height: 55,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  icon: {
    marginRight: 10,
  },
  input: { 
    flex: 1, 
    fontSize: 16,
    color: '#333',
  },
  button: { 
    backgroundColor: '#6200ea', 
    height: 55,
    borderRadius: 12,
    justifyContent: 'center', 
    alignItems: 'center',
    marginTop: 20,
    shadowColor: "#6200ea",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  buttonText: { 
    color: 'white', 
    fontWeight: 'bold', 
    fontSize: 16,
    letterSpacing: 1 
  },
  loginRedirect: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 25,
  },
  textNormal: {
    color: '#666',
    fontSize: 15,
  },
  linkText: { 
    color: '#6200ea', 
    fontWeight: 'bold',
    fontSize: 15,
  },
});

export default SignUpSqlite;