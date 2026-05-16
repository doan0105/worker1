import * as FileSystem from 'expo-file-system';
import { DetectedItem, ParsedItem } from '../types';

const API_KEY = process.env.EXPO_PUBLIC_CLAUDE_API_KEY!;
const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-6';

async function callClaude(content: object[]): Promise<string> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2048,
      messages: [{ role: 'user', content }],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Claude API lỗi: ${err}`);
  }

  const data = await response.json();
  return data.content[0].text as string;
}

function parseJsonFromText<T>(text: string): T {
  // Extract JSON from markdown code blocks if present
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonStr = codeBlockMatch ? codeBlockMatch[1] : text;

  // Find JSON array or object
  const arrayMatch = jsonStr.match(/\[[\s\S]*\]/);
  const objectMatch = jsonStr.match(/\{[\s\S]*\}/);

  const raw = arrayMatch ?? objectMatch;
  if (!raw) throw new Error('Không tìm thấy JSON trong phản hồi');

  return JSON.parse(raw[0]) as T;
}

export async function analyzeRoomPhoto(imageUri: string): Promise<DetectedItem[]> {
  const base64 = await FileSystem.readAsStringAsync(imageUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const text = await callClaude([
    {
      type: 'image',
      source: { type: 'base64', media_type: 'image/jpeg', data: base64 },
    },
    {
      type: 'text',
      text: `Bạn đang nhìn vào ảnh chụp một không gian (phòng, kho, tủ, v.v.).
Hãy liệt kê TẤT CẢ đồ vật bạn có thể nhận ra trong ảnh.

Với mỗi đồ vật, ghi rõ:
- Tên đồ vật (bằng tiếng Việt, ngắn gọn)
- Vị trí cụ thể trong ảnh (ví dụ: trên kệ trên cùng bên trái, trong ngăn kéo, dưới bàn, góc phải...)

Trả lời CHÍNH XÁC theo định dạng JSON sau, không thêm text khác:
[
  {"name": "tên đồ vật", "location_hint": "vị trí trong ảnh", "description": "mô tả thêm nếu có"},
  ...
]`,
    },
  ]);

  try {
    const items = parseJsonFromText<DetectedItem[]>(text);
    return items.map(item => ({ ...item, selected: true }));
  } catch {
    return [];
  }
}

export async function analyzeHandwriting(imageUri: string): Promise<DetectedItem[]> {
  const base64 = await FileSystem.readAsStringAsync(imageUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const text = await callClaude([
    {
      type: 'image',
      source: { type: 'base64', media_type: 'image/jpeg', data: base64 },
    },
    {
      type: 'text',
      text: `Đây là ảnh chụp một ghi chú viết tay về đồ vật và vị trí của chúng.
Hãy đọc và trích xuất danh sách đồ vật cùng vị trí của chúng.

Trả lời CHÍNH XÁC theo định dạng JSON sau, không thêm text khác:
[
  {"name": "tên đồ vật", "location_hint": "vị trí hoặc phòng", "description": "ghi chú thêm nếu có"},
  ...
]

Nếu không đọc được, trả về mảng rỗng: []`,
    },
  ]);

  try {
    const items = parseJsonFromText<DetectedItem[]>(text);
    return items.map(item => ({ ...item, selected: true }));
  } catch {
    return [];
  }
}

export async function parseVoiceInput(userText: string): Promise<ParsedItem> {
  const text = await callClaude([
    {
      type: 'text',
      text: `Từ câu nói/ghi chú sau của người dùng, hãy trích xuất thông tin về đồ vật và vị trí của nó.

Input: "${userText}"

Trả lời CHÍNH XÁC theo định dạng JSON sau, không thêm text khác:
{"item_name": "tên đồ vật", "location": "tên phòng/khu vực hoặc null", "note": "vị trí cụ thể hoặc ghi chú hoặc null"}`,
    },
  ]);

  try {
    return parseJsonFromText<ParsedItem>(text);
  } catch {
    return { item_name: userText, location: null, note: null };
  }
}
