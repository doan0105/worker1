import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getLocations, createLocation, getItems, deleteLocation } from '@/lib/supabase';
import { Location } from '@/types';

const EMOJIS = ['📦', '🛏️', '🛋️', '🍳', '💻', '🚿', '🚗', '👔', '📚', '🎮', '🧸', '🏠'];

interface LocationWithCount extends Location {
  count: number;
}

export default function RoomsScreen() {
  const [locations, setLocations] = useState<LocationWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [addModal, setAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmoji, setNewEmoji] = useState('📦');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [locs, items] = await Promise.all([getLocations(), getItems()]);
      const withCount = locs.map(loc => ({
        ...loc,
        count: items.filter(i => i.location_id === loc.id).length,
      }));
      setLocations(withCount);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function handleAdd() {
    if (!newName.trim()) return;
    setSaving(true);
    try {
      await createLocation(newName.trim(), newEmoji);
      setNewName('');
      setNewEmoji('📦');
      setAddModal(false);
      load();
    } catch (e: any) {
      Alert.alert('Lỗi', e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(loc: LocationWithCount) {
    if (loc.count > 0) {
      Alert.alert(
        'Không thể xóa',
        `Phòng "${loc.name}" còn ${loc.count} đồ vật. Hãy chuyển hoặc xóa đồ vật trước.`
      );
      return;
    }
    Alert.alert('Xóa phòng', `Xóa "${loc.name}"?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          await deleteLocation(loc.id);
          load();
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={locations}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push({ pathname: '/room/[id]', params: { id: item.id, name: item.name } })}
            onLongPress={() => handleDelete(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.emoji}>{item.emoji}</Text>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.count}>{item.count} đồ vật</Text>
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <TouchableOpacity style={styles.addCard} onPress={() => setAddModal(true)}>
            <Ionicons name="add-circle-outline" size={32} color="#FF6B35" />
            <Text style={styles.addText}>Thêm phòng / khu vực</Text>
          </TouchableOpacity>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🏠</Text>
            <Text style={styles.emptyText}>Chưa có phòng nào</Text>
          </View>
        }
      />

      <Modal visible={addModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Thêm phòng / khu vực</Text>

            <TextInput
              style={styles.nameInput}
              value={newName}
              onChangeText={setNewName}
              placeholder="Tên phòng (vd: Phòng ngủ, Nhà kho...)"
              placeholderTextColor="#bbb"
              autoFocus
            />

            <Text style={styles.emojiLabel}>Chọn biểu tượng:</Text>
            <View style={styles.emojiGrid}>
              {EMOJIS.map(e => (
                <TouchableOpacity
                  key={e}
                  style={[styles.emojiBtn, newEmoji === e && styles.emojiBtnSelected]}
                  onPress={() => setNewEmoji(e)}
                >
                  <Text style={styles.emojiOption}>{e}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => { setAddModal(false); setNewName(''); }}>
                <Text style={styles.cancelBtnText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, (!newName.trim() || saving) && styles.saveBtnDisabled]}
                onPress={handleAdd}
                disabled={!newName.trim() || saving}
              >
                {saving ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.saveBtnText}>Lưu</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F0' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF8F0' },
  grid: { padding: 12, paddingBottom: 32 },
  row: { gap: 12 },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  emoji: { fontSize: 36, marginBottom: 8 },
  name: { fontSize: 15, fontWeight: '700', color: '#1a1a1a', textAlign: 'center', marginBottom: 4 },
  count: { fontSize: 12, color: '#FF6B35', fontWeight: '500' },
  addCard: {
    margin: 0,
    backgroundColor: '#FFF3EE',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: '#FF6B35',
    borderStyle: 'dashed',
  },
  addText: { fontSize: 15, color: '#FF6B35', fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#888' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a1a', marginBottom: 20 },
  nameInput: {
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#1a1a1a',
    marginBottom: 20,
  },
  emojiLabel: { fontSize: 14, color: '#888', marginBottom: 10 },
  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  emojiBtn: { padding: 8, borderRadius: 8 },
  emojiBtnSelected: { backgroundColor: '#FFF3EE' },
  emojiOption: { fontSize: 28 },
  modalActions: { flexDirection: 'row', gap: 12 },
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
