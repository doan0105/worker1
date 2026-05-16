import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  Switch,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import LocationPicker from '@/components/LocationPicker';
import { createItem, getLocations, uploadImage } from '@/lib/supabase';
import { DetectedItem, Location } from '@/types';

interface ReviewItem extends DetectedItem {
  location_id?: string;
  location_note_text?: string;
}

export default function ReviewScreen() {
  const params = useLocalSearchParams<{ items: string; imageUri: string }>();
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    try {
      const parsed: DetectedItem[] = JSON.parse(params.items ?? '[]');
      setItems(parsed.map(i => ({ ...i, selected: true })));
    } catch {
      setItems([{ name: '', location_hint: '', selected: true }]);
    }
    getLocations().then(setLocations).catch(console.error);
  }, []);

  function updateItem(index: number, updates: Partial<ReviewItem>) {
    setItems(prev => prev.map((item, i) => (i === index ? { ...item, ...updates } : item)));
  }

  function addBlankItem() {
    setItems(prev => [...prev, { name: '', location_hint: '', selected: true }]);
  }

  async function handleSave() {
    const toSave = items.filter(i => i.selected && i.name.trim());
    if (toSave.length === 0) {
      Alert.alert('Chưa có đồ vật', 'Hãy bật chọn ít nhất một đồ vật để lưu.');
      return;
    }

    setSaving(true);
    try {
      let imageUrl: string | undefined;
      if (params.imageUri) {
        try {
          imageUrl = await uploadImage(params.imageUri);
        } catch {
          // image upload failed, continue without it
        }
      }

      await Promise.all(
        toSave.map(item =>
          createItem({
            name: item.name.trim(),
            description: item.description,
            location_id: item.location_id,
            location_note: item.location_note_text?.trim() || item.location_hint || undefined,
            image_url: imageUrl,
            tags: [],
          })
        )
      );

      Alert.alert(
        '✅ Đã lưu!',
        `Đã lưu ${toSave.length} đồ vật thành công.`,
        [{ text: 'OK', onPress: () => router.replace('/(tabs)/') }]
      );
    } catch (e: any) {
      Alert.alert('Lỗi khi lưu', e.message ?? 'Không thể lưu. Kiểm tra kết nối Supabase.');
    } finally {
      setSaving(false);
    }
  }

  const selectedCount = items.filter(i => i.selected && i.name.trim()).length;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SafeAreaView style={styles.container} edges={['bottom']}>
        {params.imageUri ? (
          <Image source={{ uri: params.imageUri }} style={styles.previewImage} resizeMode="cover" />
        ) : null}

        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.sectionTitle}>
            Claude nhận diện {items.length} đồ vật — bật/tắt để chọn cái cần lưu
          </Text>

          {items.map((item, index) => (
            <View key={index} style={[styles.itemCard, !item.selected && styles.itemCardOff]}>
              <View style={styles.itemHeader}>
                <Switch
                  value={item.selected}
                  onValueChange={val => updateItem(index, { selected: val })}
                  trackColor={{ true: '#FF6B35' }}
                />
                <TextInput
                  style={[styles.nameInput, !item.selected && styles.textOff]}
                  value={item.name}
                  onChangeText={text => updateItem(index, { name: text })}
                  placeholder="Tên đồ vật..."
                  placeholderTextColor="#bbb"
                  editable={item.selected}
                />
              </View>

              {item.selected && (
                <>
                  <LocationPicker
                    locations={locations}
                    selectedId={item.location_id}
                    onSelect={loc => updateItem(index, { location_id: loc?.id })}
                  />
                  <TextInput
                    style={styles.noteInput}
                    value={item.location_note_text ?? item.location_hint}
                    onChangeText={text => updateItem(index, { location_note_text: text })}
                    placeholder="Vị trí cụ thể (vd: ngăn trái, kệ trên)..."
                    placeholderTextColor="#bbb"
                  />
                </>
              )}
            </View>
          ))}

          <TouchableOpacity style={styles.addMoreBtn} onPress={addBlankItem}>
            <Text style={styles.addMoreText}>+ Thêm đồ vật khác</Text>
          </TouchableOpacity>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.saveBtn, (selectedCount === 0 || saving) && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={selectedCount === 0 || saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveBtnText}>
                Lưu {selectedCount > 0 ? `${selectedCount} ` : ''}đồ vật
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F0' },
  previewImage: { width: '100%', height: 160 },
  scroll: { padding: 16, paddingBottom: 24, gap: 12 },
  sectionTitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 4,
    lineHeight: 20,
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  itemCardOff: { opacity: 0.5 },
  itemHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingVertical: 4,
  },
  textOff: { color: '#aaa' },
  noteInput: {
    fontSize: 14,
    color: '#555',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  addMoreBtn: {
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
  },
  addMoreText: { color: '#999', fontSize: 15 },
  footer: {
    padding: 16,
    paddingBottom: 8,
    backgroundColor: '#FFF8F0',
    borderTopWidth: 1,
    borderTopColor: '#f0e8e0',
  },
  saveBtn: {
    backgroundColor: '#FF6B35',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveBtnDisabled: { backgroundColor: '#ffcbb8' },
  saveBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
