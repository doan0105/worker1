import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Location } from '../types';

interface Props {
  locations: Location[];
  selectedId?: string;
  onSelect: (location: Location | null) => void;
}

export default function LocationPicker({ locations, selectedId, onSelect }: Props) {
  const [visible, setVisible] = useState(false);
  const selected = locations.find(l => l.id === selectedId);

  return (
    <>
      <TouchableOpacity style={styles.trigger} onPress={() => setVisible(true)}>
        {selected ? (
          <Text style={styles.selectedText}>
            {selected.emoji} {selected.name}
          </Text>
        ) : (
          <Text style={styles.placeholder}>Chọn phòng/khu vực...</Text>
        )}
        <Ionicons name="chevron-down" size={16} color="#999" />
      </TouchableOpacity>

      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.header}>
              <Text style={styles.title}>Chọn vị trí</Text>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.option}
              onPress={() => {
                onSelect(null);
                setVisible(false);
              }}
            >
              <Text style={styles.optionEmoji}>❓</Text>
              <Text style={styles.optionText}>Chưa biết</Text>
            </TouchableOpacity>

            <FlatList
              data={locations}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.option, item.id === selectedId && styles.optionSelected]}
                  onPress={() => {
                    onSelect(item);
                    setVisible(false);
                  }}
                >
                  <Text style={styles.optionEmoji}>{item.emoji}</Text>
                  <Text style={[styles.optionText, item.id === selectedId && styles.optionTextSelected]}>
                    {item.name}
                  </Text>
                  {item.id === selectedId && (
                    <Ionicons name="checkmark" size={18} color="#FF6B35" />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  selectedText: {
    fontSize: 15,
    color: '#1a1a1a',
  },
  placeholder: {
    fontSize: 15,
    color: '#bbb',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 32,
    maxHeight: '70%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 12,
  },
  optionSelected: {
    backgroundColor: '#FFF3EE',
  },
  optionEmoji: {
    fontSize: 22,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    color: '#1a1a1a',
  },
  optionTextSelected: {
    color: '#FF6B35',
    fontWeight: '600',
  },
});
