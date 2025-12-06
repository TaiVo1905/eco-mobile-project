import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { StyleSheet, View } from "react-native";
import SignUpSqlite from "../../../components/SignUpSqlite";

const SignupScreen = () => {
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
      <SignUpSqlite />
    </View>
  );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
export default SignupScreen;