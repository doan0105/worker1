import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#FF6B35',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#f0f0f0',
        },
        headerStyle: { backgroundColor: '#FFF8F0' },
        headerTitleStyle: { color: '#1a1a1a', fontWeight: '700' },
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tìm kiếm',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="search" size={size} color={color} />
          ),
          headerTitle: '📦 Đồ Đạc Của Tôi',
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Thêm đồ',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle" size={size} color={color} />
          ),
          headerTitle: 'Thêm đồ vật',
        }}
      />
      <Tabs.Screen
        name="rooms"
        options={{
          title: 'Theo phòng',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid" size={size} color={color} />
          ),
          headerTitle: 'Duyệt theo phòng',
        }}
      />
    </Tabs>
  );
}
