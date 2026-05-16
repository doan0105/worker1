import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import { Item, Location } from '../types';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Locations
export async function getLocations(): Promise<Location[]> {
  const { data, error } = await supabase
    .from('locations')
    .select('*')
    .order('name');
  if (error) throw error;
  return data ?? [];
}

export async function createLocation(name: string, emoji: string): Promise<Location> {
  const { data, error } = await supabase
    .from('locations')
    .insert({ name, emoji })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteLocation(id: string): Promise<void> {
  const { error } = await supabase.from('locations').delete().eq('id', id);
  if (error) throw error;
}

// Items
export async function getItems(search?: string, locationId?: string): Promise<Item[]> {
  let query = supabase
    .from('items')
    .select('*, location:locations(*)')
    .order('updated_at', { ascending: false });

  if (search) {
    query = query.ilike('name', `%${search}%`);
  }
  if (locationId) {
    query = query.eq('location_id', locationId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getItem(id: string): Promise<Item> {
  const { data, error } = await supabase
    .from('items')
    .select('*, location:locations(*)')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function createItem(item: Omit<Item, 'id' | 'created_at' | 'updated_at' | 'location'>): Promise<Item> {
  const { data, error } = await supabase
    .from('items')
    .insert(item)
    .select('*, location:locations(*)')
    .single();
  if (error) throw error;
  return data;
}

export async function updateItem(id: string, updates: Partial<Item>): Promise<Item> {
  const { location, ...rest } = updates as Item;
  const { data, error } = await supabase
    .from('items')
    .update(rest)
    .eq('id', id)
    .select('*, location:locations(*)')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteItem(id: string): Promise<void> {
  const { error } = await supabase.from('items').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadImage(localUri: string): Promise<string> {
  const filename = `${Date.now()}.jpg`;
  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const byteArray = Uint8Array.from(atob(base64), c => c.charCodeAt(0));

  const { error } = await supabase.storage
    .from('item-images')
    .upload(filename, byteArray, { contentType: 'image/jpeg', upsert: false });

  if (error) throw error;

  const { data } = supabase.storage.from('item-images').getPublicUrl(filename);
  return data.publicUrl;
}
