import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getUserByCredentials } from '../services/db-service';

const LogInSqlite = () => {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const json = await AsyncStorage.getItem('loggedInUser');
        if (json) {
          const user = JSON.parse(json);
          if (user && user.role === 'admin') {
            router.replace('./dashboard');
          } else {
            router.replace('./home');
          }
        }
      } catch (error) {
        console.error('Error checking session:', error);
      }
    };

    checkSession();
  }, []);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu!');
      return;
    }

    try {
      const user = await getUserByCredentials(username, password);
      
      if (user) {
        await AsyncStorage.setItem('loggedInUser', JSON.stringify(user));

        Alert.alert('Đăng nhập thành công', `Xin chào, ${user.username}!`, [
          {
            text: 'Bắt đầu',
            onPress: () => {
              return user.role == 'admin' ? router.replace('./dashboard'): router.replace('./home'); 
            },
          },
        ]);
      } else {
        Alert.alert('Đăng nhập thất bại', 'Tên đăng nhập hoặc mật khẩu không chính xác.');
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
              <Text style={styles.title}>Chào mừng trở lại!</Text>
              <Text style={styles.subtitle}>Đăng nhập để tiếp tục mua sắm</Text>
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
              <TouchableOpacity style={styles.forgotPassword} onPress={() => Alert.alert("Tính năng đang phát triển")}>
                <Text style={styles.forgotText}>Quên mật khẩu?</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.button} onPress={handleLogin} activeOpacity={0.8}>
                <Text style={styles.buttonText}>ĐĂNG NHẬP</Text>
              </TouchableOpacity>

              <View style={styles.registerRedirect}>
                <Text style={styles.textNormal}>Chưa có tài khoản? </Text>
                <TouchableOpacity onPress={() => router.push('/signup')}>
                  <Text style={styles.linkText}>Đăng ký ngay</Text>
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
    fontSize: 30, 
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
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotText: {
    color: '#666',
    fontSize: 14,
  },
  button: { 
    backgroundColor: '#6200ea', 
    height: 55,
    borderRadius: 12,
    justifyContent: 'center', 
    alignItems: 'center',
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
  registerRedirect: {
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

export default LogInSqlite;