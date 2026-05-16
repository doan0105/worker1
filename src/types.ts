export interface Location {
  id: string;
  name: string;
  emoji: string;
  created_at: string;
}

export interface Item {
  id: string;
  name: string;
  description?: string;
  location_id?: string;
  location_note?: string;
  image_url?: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  location?: Location;
}

export interface DetectedItem {
  name: string;
  location_hint: string;
  description?: string;
  selected?: boolean;
  location_id?: string;
}

export interface ParsedItem {
  item_name: string;
  location: string | null;
  note: string | null;
}
