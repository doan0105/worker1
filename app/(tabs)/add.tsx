import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { analyzeRoomPhoto, analyzeHandwriting, parseVoiceInput } from '@/lib/claude';
import { DetectedItem } from '@/types';

type InputMode = null | 'processing' | 'voice' | 'manual' | 'review';

export default function AddScreen() {
  const [mode, setMode] = useState<InputMode>(null);
  const [detectedItems, setDetectedItems] = useState<DetectedItem[]>([]);
  const [voiceText, setVoiceText] = useState('');
  const [capturedImageUri, setCapturedImageUri] = useState<string | undefined>();

  async function compressImage(uri: string): Promise<string> {
    const result = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: 1024 } }], {
      compress: 0.75,
      format: ImageManipulator.SaveFormat.JPEG,
    });
    return result.uri;
  }

  async function handleRoomPhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Cần quyền camera', 'Hãy cấp quyền camera trong Cài đặt để dùng tính năng này.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });

    if (result.canceled) return;

    setMode('processing');
    try {
      const compressed = await compressImage(result.assets[0].uri);
      setCapturedImageUri(compressed);
      const items = await analyzeRoomPhoto(compressed);
      if (items.length === 0) {
        Alert.alert('Không nhận diện được', 'Claude không nhận ra đồ vật nào trong ảnh. Hãy thử ảnh khác rõ hơn.');
        setMode(null);
        return;
      }
      setDetectedItems(items);
      setMode('review');
    } catch (e: any) {
      Alert.alert('Lỗi', e.message ?? 'Không thể phân tích ảnh. Kiểm tra API key và kết nối mạng.');
      setMode(null);
    }
  }

  async function handleHandwriting() {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });

    if (result.canceled) return;

    setMode('processing');
    try {
      const compressed = await compressImage(result.assets[0].uri);
      const items = await analyzeHandwriting(compressed);
      if (items.length === 0) {
        Alert.alert('Không đọc được', 'Claude không đọc được chữ trong ảnh. Hãy thử ảnh rõ hơn.');
        setMode(null);
        return;
      }
      setDetectedItems(items);
      setMode('review');
    } catch (e: any) {
      Alert.alert('Lỗi', e.message ?? 'Không thể đọc chữ viết tay.');
      setMode(null);
    }
  }

  async function handleVoiceSubmit() {
    if (!voiceText.trim()) return;
    setMode('processing');
    try {
      const parsed = await parseVoiceInput(voiceText.trim());
      const item: DetectedItem = {
        name: parsed.item_name,
        location_hint: parsed.location ?? '',
        description: parsed.note ?? undefined,
        selected: true,
      };
      setDetectedItems([item]);
      setMode('review');
    } catch {
      setDetectedItems([{ name: voiceText.trim(), location_hint: '', selected: true }]);
      setMode('review');
    }
  }

  if (mode === 'processing') {
    return (
      <View style={styles.processingContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
        <Text style={styles.processingText}>Claude đang phân tích...</Text>
        <Text style={styles.processingSubtext}>Vui lòng chờ trong giây lát</Text>
      </View>
    );
  }

  if (mode === 'review') {
    router.push({
      pathname: '/review',
      params: {
        items: JSON.stringify(detectedItems),
        imageUri: capturedImageUri ?? '',
      },
    });
    setMode(null);
    return null;
  }

  if (mode === 'voice') {
    return (
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <SafeAreaView style={styles.container} edges={['bottom']}>
          <ScrollView contentContainerStyle={styles.voiceContainer}>
            <Text style={styles.voiceTitle}>🎤 Nhập bằng giọng nói hoặc văn bản</Text>
            <Text style={styles.voiceHint}>
              Nói hoặc gõ ví dụ:{'\n'}
              "Sạc điện thoại để trong ngăn kéo bàn làm việc"{'\n'}
              "Kính mắt trên kệ phòng ngủ"
            </Text>
            <TextInput
              style={styles.voiceInput}
              value={voiceText}
              onChangeText={setVoiceText}
              placeholder="Nhập hoặc dùng mic trên bàn phím..."
              placeholderTextColor="#bbb"
              multiline
              autoFocus
              textAlignVertical="top"
            />
            <TouchableOpacity
              style={[styles.submitBtn, !voiceText.trim() && styles.submitBtnDisabled]}
              onPress={handleVoiceSubmit}
              disabled={!voiceText.trim()}
            >
              <Text style={styles.submitBtnText}>Phân tích với Claude →</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => { setMode(null); setVoiceText(''); }}>
              <Text style={styles.cancelBtnText}>Hủy</Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.menuContainer}>
        <Text style={styles.menuTitle}>Chọn cách thêm đồ vật</Text>

        <TouchableOpacity style={[styles.menuItem, { backgroundColor: '#FFF3EE' }]} onPress={handleRoomPhoto}>
          <View style={[styles.menuIcon, { backgroundColor: '#FF6B35' }]}>
            <Ionicons name="camera" size={28} color="#fff" />
          </View>
          <View style={styles.menuContent}>
            <Text style={styles.menuItemTitle}>Chụp ảnh phòng / kho</Text>
            <Text style={styles.menuItemDesc}>
              Chụp 1 ảnh, Claude AI tự nhận diện tất cả đồ vật và vị trí
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#FF6B35" />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, { backgroundColor: '#F0F7FF' }]} onPress={handleHandwriting}>
          <View style={[styles.menuIcon, { backgroundColor: '#4A90E2' }]}>
            <Ionicons name="pencil" size={28} color="#fff" />
          </View>
          <View style={styles.menuContent}>
            <Text style={styles.menuItemTitle}>Chụp chữ viết tay</Text>
            <Text style={styles.menuItemDesc}>
              Chụp tờ giấy ghi chú tay, Claude đọc và trích xuất thông tin
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#4A90E2" />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, { backgroundColor: '#F0FFF4' }]} onPress={() => setMode('voice')}>
          <View style={[styles.menuIcon, { backgroundColor: '#27AE60' }]}>
            <Ionicons name="mic" size={28} color="#fff" />
          </View>
          <View style={styles.menuContent}>
            <Text style={styles.menuItemTitle}>Nhập bằng giọng / văn bản</Text>
            <Text style={styles.menuItemDesc}>
              Nói hoặc gõ mô tả đồ vật và vị trí, Claude sẽ hiểu và sắp xếp
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#27AE60" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuItem, { backgroundColor: '#FFF8F0' }]}
          onPress={() => {
            setDetectedItems([{ name: '', location_hint: '', selected: true }]);
            setMode('review');
          }}
        >
          <View style={[styles.menuIcon, { backgroundColor: '#9B59B6' }]}>
            <Ionicons name="create" size={28} color="#fff" />
          </View>
          <View style={styles.menuContent}>
            <Text style={styles.menuItemTitle}>Nhập thủ công</Text>
            <Text style={styles.menuItemDesc}>
              Tự điền tên đồ vật, phòng và ghi chú vị trí
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#9B59B6" />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F0',
  },
  processingContainer: {
    flex: 1,
    backgroundColor: '#FFF8F0',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  processingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  processingSubtext: {
    fontSize: 14,
    color: '#888',
  },
  menuContainer: {
    padding: 16,
    gap: 12,
  },
  menuTitle: {
    fontSize: 15,
    color: '#888',
    marginBottom: 4,
    fontWeight: '500',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },
  menuIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuContent: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  menuItemDesc: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  voiceContainer: {
    padding: 20,
    gap: 16,
  },
  voiceTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  voiceHint: {
    fontSize: 14,
    color: '#666',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 14,
    lineHeight: 22,
  },
  voiceInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FF6B35',
    padding: 14,
    fontSize: 16,
    color: '#1a1a1a',
    minHeight: 120,
  },
  submitBtn: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitBtnDisabled: {
    backgroundColor: '#ffcbb8',
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  cancelBtnText: {
    color: '#888',
    fontSize: 15,
  },
});
