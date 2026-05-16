import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import LocationPicker from '@/components/LocationPicker';
import { getItem, updateItem, deleteItem, getLocations, uploadImage } from '@/lib/supabase';
import { Item, Location } from '@/types';

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [item, setItem] = useState<Item | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit fields
  const [name, setName] = useState('');
  const [locationId, setLocationId] = useState<string | undefined>();
  const [locationNote, setLocationNote] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    load();
    getLocations().then(setLocations).catch(console.error);
  }, [id]);

  async function load() {
    try {
      const data = await getItem(id!);
      setItem(data);
      setName(data.name);
      setLocationId(data.location_id);
      setLocationNote(data.location_note ?? '');
      setDescription(data.description ?? '');
    } catch (e: any) {
      Alert.alert('Lỗi', 'Không tìm thấy đồ vật này.');
      router.back();
    }
  }

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert('Thiếu tên', 'Hãy nhập tên đồ vật.');
      return;
    }
    setSaving(true);
    try {
      const updated = await updateItem(id!, {
        name: name.trim(),
        location_id: locationId,
        location_note: locationNote.trim() || undefined,
        description: description.trim() || undefined,
      });
      setItem(updated);
      setEditing(false);
    } catch (e: any) {
      Alert.alert('Lỗi', e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    Alert.alert('Xóa đồ vật', `Xóa "${item?.name}"? Hành động này không thể hoàn tác.`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          await deleteItem(id!);
          router.replace('/(tabs)/');
        },
      },
    ]);
  }

  async function handleChangePhoto() {
    const result = await ImagePicker.launchCameraAsync({ quality: 0.9 });
    if (result.canceled) return;
    setSaving(true);
    try {
      const compressed = await ImageManipulator.manipulateAsync(
        result.assets[0].uri,
        [{ resize: { width: 800 } }],
        { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG }
      );
      const url = await uploadImage(compressed.uri);
      const updated = await updateItem(id!, { image_url: url });
      setItem(updated);
    } catch (e: any) {
      Alert.alert('Lỗi', e.message);
    } finally {
      setSaving(false);
    }
  }

  if (!item) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <ScrollView>
          {/* Photo */}
          <TouchableOpacity onPress={handleChangePhoto} activeOpacity={0.8}>
            {item.image_url ? (
              <Image source={{ uri: item.image_url }} style={styles.image} resizeMode="cover" />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera-outline" size={40} color="#ccc" />
                <Text style={styles.imagePlaceholderText}>Chạm để thêm ảnh</Text>
              </View>
            )}
            {saving && (
              <View style={styles.imageOverlay}>
                <ActivityIndicator color="#fff" />
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.content}>
            {editing ? (
              <>
                <Text style={styles.label}>Tên đồ vật</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="Tên đồ vật..."
                  autoFocus
                />

                <Text style={styles.label}>Phòng / khu vực</Text>
                <LocationPicker
                  locations={locations}
                  selectedId={locationId}
                  onSelect={loc => setLocationId(loc?.id)}
                />

                <Text style={styles.label}>Vị trí cụ thể</Text>
                <TextInput
                  style={styles.input}
                  value={locationNote}
                  onChangeText={setLocationNote}
                  placeholder="Vd: ngăn trái, kệ trên cùng..."
                />

                <Text style={styles.label}>Ghi chú</Text>
                <TextInput
                  style={[styles.input, styles.multiline]}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Ghi chú thêm..."
                  multiline
                />

                <View style={styles.editActions}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => {
                      setEditing(false);
                      setName(item.name);
                      setLocationId(item.location_id);
                      setLocationNote(item.location_note ?? '');
                      setDescription(item.description ?? '');
                    }}
                  >
                    <Text style={styles.cancelBtnText}>Hủy</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                    onPress={handleSave}
                    disabled={saving}
                  >
                    {saving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.saveBtnText}>Lưu</Text>}
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.itemName}>{item.name}</Text>

                {item.location && (
                  <View style={styles.locationRow}>
                    <Text style={styles.locationEmoji}>{item.location.emoji}</Text>
                    <Text style={styles.locationText}>{item.location.name}</Text>
                  </View>
                )}

                {item.location_note ? (
                  <View style={styles.infoRow}>
                    <Ionicons name="location-outline" size={16} color="#FF6B35" />
                    <Text style={styles.infoText}>{item.location_note}</Text>
                  </View>
                ) : null}

                {item.description ? (
                  <View style={styles.infoRow}>
                    <Ionicons name="document-text-outline" size={16} color="#888" />
                    <Text style={styles.infoText}>{item.description}</Text>
                  </View>
                ) : null}

                <View style={styles.infoRow}>
                  <Ionicons name="time-outline" size={16} color="#bbb" />
                  <Text style={[styles.infoText, { color: '#bbb' }]}>
                    Thêm {new Date(item.created_at).toLocaleDateString('vi-VN')}
                  </Text>
                </View>

                <View style={styles.actions}>
                  <TouchableOpacity style={styles.editBtn} onPress={() => setEditing(true)}>
                    <Ionicons name="pencil" size={18} color="#FF6B35" />
                    <Text style={styles.editBtnText}>Chỉnh sửa</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                    <Ionicons name="trash-outline" size={18} color="#e74c3c" />
                    <Text style={styles.deleteBtnText}>Xóa</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F0' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF8F0' },
  image: { width: '100%', height: 260 },
  imagePlaceholder: {
    width: '100%',
    height: 180,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  imagePlaceholderText: { color: '#ccc', fontSize: 14 },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 20, gap: 12 },
  itemName: { fontSize: 24, fontWeight: '800', color: '#1a1a1a' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  locationEmoji: { fontSize: 22 },
  locationText: { fontSize: 17, color: '#FF6B35', fontWeight: '600' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  infoText: { flex: 1, fontSize: 15, color: '#555', lineHeight: 22 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#FF6B35',
    borderRadius: 12,
    paddingVertical: 14,
  },
  editBtnText: { color: '#FF6B35', fontSize: 16, fontWeight: '600' },
  deleteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#e74c3c',
    borderRadius: 12,
    paddingVertical: 14,
  },
  deleteBtnText: { color: '#e74c3c', fontSize: 16, fontWeight: '600' },
  label: { fontSize: 13, color: '#888', fontWeight: '600', marginTop: 4 },
  input: {
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: '#1a1a1a',
    backgroundColor: '#fff',
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  editActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: 16, color: '#666' },
  saveBtn: {
    flex: 1,
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnDisabled: { backgroundColor: '#ffcbb8' },
  saveBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
