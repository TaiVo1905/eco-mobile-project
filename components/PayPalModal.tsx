import React from 'react';
import { Modal, View, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';

interface PayPalModalProps {
  visible: boolean;
  approvalUrl: string | null;
  onSuccess: (url: string) => void;
  onCancel: () => void;
}

const PayPalModal: React.FC<PayPalModalProps> = ({ visible, approvalUrl, onSuccess, onCancel }) => {
  
  const handleNavigationStateChange = (navState: any) => {
    const { url } = navState;
    if (!url) return;

    if (url.includes('https://example.com/return')) {
      onSuccess(url); 
      return;
    }

    if (url.includes('https://example.com/cancel')) {
      onCancel();
      return;
    }
  };

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        <View style={styles.header}>
            <TouchableOpacity onPress={onCancel}>
                <Ionicons name="close" size={30} color="#333" />
            </TouchableOpacity>
        </View>

        {approvalUrl ? (
          <WebView
            source={{ uri: approvalUrl }}
            onNavigationStateChange={handleNavigationStateChange}
            startInLoadingState
            renderLoading={() => <ActivityIndicator size="large" color="#6200ea" style={styles.loader}/>}
          />
        ) : (
          <ActivityIndicator size="large" color="#6200ea" style={{marginTop: 50}} />
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 15, alignItems: 'flex-end', borderBottomWidth: 1, borderColor: '#eee', marginTop: 40 },
  loader: { position: 'absolute', top: '50%', left: '50%' }
});

export default PayPalModal;