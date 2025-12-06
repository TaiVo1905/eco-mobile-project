import { useFocusEffect, useRouter } from "expo-router";
import LogInSqlite from "../../../components/LogInSqlite";
import { View, Text, StyleSheet } from "react-native";
import { useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SigninScreen = () => {

  const router = useRouter();

  const checkSession = useCallback(async () => {
    try {
      const json = await AsyncStorage.getItem('loggedInUser');
      if (json) {
        const user = JSON.parse(json);
        if (user && user.role === 'admin') {
          router.replace('/dashboard');
        } else {
          router.replace('/home');
        }
      }
    } catch (error) {
      console.error('Error checking session on signup tab:', error);
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      checkSession();
    }, [checkSession])
  );
  
  return (
    <View style={styles.container}>
        <LogInSqlite/>
    </View>
  );
}
const styles = StyleSheet.create({
    container: {
        flex: 1
    },
});
export default SigninScreen;