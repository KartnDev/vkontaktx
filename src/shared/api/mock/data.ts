/**
 * VK API Mock Data
 * ================
 *
 * Realistic mock data for testing without VK token.
 * Enable mock mode by setting VITE_USE_MOCK=true in .env
 */

import type {
  VKUser,
  VKMessage,
  VKConversation,
  VKConversationWithLastMessage,
  VKGetConversationsResponse,
  VKGetHistoryResponse,
  VKNewsfeedResponse,
  VKNewsfeedItem,
  VKAudio,
  VKAudioPlaylist,
  VKGetAudioResponse,
  VKGetPlaylistsResponse,
  VKGetFriendsResponse,
  VKGroup,
} from "../vk/types";

// ==========================================
// USERS
// ==========================================

const mockUsers: VKUser[] = [
  {
    id: 1,
    first_name: "Павел",
    last_name: "Дуров",
    photo_50: "https://sun9-80.userapi.com/impg/c857420/v857420244/1d9c8e/tGjEMqGt-Lc.jpg?size=50x50&quality=96&sign=d3a9c4a5d3d5f1c3c1c4c2c3c1c2c3c4&type=album",
    photo_100: "https://sun9-80.userapi.com/impg/c857420/v857420244/1d9c8e/tGjEMqGt-Lc.jpg?size=100x100&quality=96&sign=d3a9c4a5d3d5f1c3c1c4c2c3c1c2c3c4&type=album",
    photo_200: "https://sun9-80.userapi.com/impg/c857420/v857420244/1d9c8e/tGjEMqGt-Lc.jpg?size=200x200&quality=96&sign=d3a9c4a5d3d5f1c3c1c4c2c3c1c2c3c4&type=album",
    online: 1,
    last_seen: { time: Date.now() / 1000 - 300, platform: 7 },
    status: "Telegram is a cloud-based messaging app",
    verified: 1,
    domain: "durov",
  },
  {
    id: 100,
    first_name: "Вы",
    last_name: "(Тестовый)",
    photo_50: "https://vk.com/images/camera_50.png",
    photo_100: "https://vk.com/images/camera_100.png",
    photo_200: "https://vk.com/images/camera_200.png",
    online: 1,
    domain: "test_user",
  },
  {
    id: 2,
    first_name: "Анна",
    last_name: "Иванова",
    photo_50: "https://sun9-31.userapi.com/impf/c639821/v639821851/2d7f5/8kZHb_aUhI8.jpg?size=50x50&quality=96&sign=placeholder",
    photo_100: "https://sun9-31.userapi.com/impf/c639821/v639821851/2d7f5/8kZHb_aUhI8.jpg?size=100x100&quality=96&sign=placeholder",
    online: 1,
    online_mobile: 1,
    last_seen: { time: Date.now() / 1000, platform: 4 },
    status: "Live, love, laugh",
  },
  {
    id: 3,
    first_name: "Алексей",
    last_name: "Петров",
    photo_50: "https://sun9-31.userapi.com/impf/c639821/v639821851/2d7f5/8kZHb_aUhI8.jpg?size=50x50&quality=96&sign=placeholder",
    photo_100: "https://sun9-31.userapi.com/impf/c639821/v639821851/2d7f5/8kZHb_aUhI8.jpg?size=100x100&quality=96&sign=placeholder",
    online: 0,
    last_seen: { time: Date.now() / 1000 - 3600, platform: 2 },
  },
  {
    id: 4,
    first_name: "Мария",
    last_name: "Сидорова",
    photo_50: "https://sun9-31.userapi.com/impf/c639821/v639821851/2d7f5/8kZHb_aUhI8.jpg?size=50x50&quality=96&sign=placeholder",
    photo_100: "https://sun9-31.userapi.com/impf/c639821/v639821851/2d7f5/8kZHb_aUhI8.jpg?size=100x100&quality=96&sign=placeholder",
    online: 1,
    last_seen: { time: Date.now() / 1000 - 60, platform: 7 },
  },
  {
    id: 5,
    first_name: "Дмитрий",
    last_name: "Козлов",
    photo_50: "https://sun9-31.userapi.com/impf/c639821/v639821851/2d7f5/8kZHb_aUhI8.jpg?size=50x50&quality=96&sign=placeholder",
    online: 0,
    last_seen: { time: Date.now() / 1000 - 86400, platform: 4 },
  },
  {
    id: 6,
    first_name: "Елена",
    last_name: "Новикова",
    photo_50: "https://sun9-31.userapi.com/impf/c639821/v639821851/2d7f5/8kZHb_aUhI8.jpg?size=50x50&quality=96&sign=placeholder",
    online: 1,
    status: "Working hard, playing harder",
  },
  {
    id: 7,
    first_name: "Сергей",
    last_name: "Федоров",
    photo_50: "https://sun9-31.userapi.com/impf/c639821/v639821851/2d7f5/8kZHb_aUhI8.jpg?size=50x50&quality=96&sign=placeholder",
    online: 0,
    last_seen: { time: Date.now() / 1000 - 7200, platform: 7 },
  },
];

const mockGroups: VKGroup[] = [
  {
    id: 1,
    name: "VK Team",
    screen_name: "team",
    is_closed: 0,
    type: "page",
    photo_50: "https://sun9-31.userapi.com/impf/c639821/v639821851/2d7f5/8kZHb_aUhI8.jpg?size=50x50&quality=96&sign=placeholder",
    photo_100: "https://sun9-31.userapi.com/impf/c639821/v639821851/2d7f5/8kZHb_aUhI8.jpg?size=100x100&quality=96&sign=placeholder",
    verified: 1,
    members_count: 1500000,
  },
  {
    id: 2,
    name: "Музыка",
    screen_name: "music",
    is_closed: 0,
    type: "group",
    photo_50: "https://sun9-31.userapi.com/impf/c639821/v639821851/2d7f5/8kZHb_aUhI8.jpg?size=50x50&quality=96&sign=placeholder",
    members_count: 5000000,
  },
  {
    id: 3,
    name: "IT и программирование",
    screen_name: "it_prog",
    is_closed: 0,
    type: "group",
    photo_50: "https://sun9-31.userapi.com/impf/c639821/v639821851/2d7f5/8kZHb_aUhI8.jpg?size=50x50&quality=96&sign=placeholder",
    members_count: 800000,
  },
];

// ==========================================
// MESSAGES
// ==========================================

let messageIdCounter = 1000;

const mockMessageTexts = [
  "Привет! Как дела?",
  "Отлично, спасибо! А у тебя?",
  "Всё хорошо, работаю над новым проектом",
  "Звучит интересно! Расскажи подробнее",
  "Это приложение для ВКонтакте на React и Tauri",
  "Круто! Когда будет готово?",
  "Скоро, осталось немного доделать",
  "Буду ждать! 👍",
  "Кстати, ты видел новую серию?",
  "Ещё нет, без спойлеров!",
  "Хорошо, молчу 🤐",
  "Давай созвонимся вечером?",
  "Да, часов в 8 удобно?",
  "Отлично, договорились!",
  "До связи!",
];

function generateMockMessages(peerId: number, count: number, offset: number): VKMessage[] {
  const messages: VKMessage[] = [];
  const now = Date.now() / 1000;

  for (let i = 0; i < count; i++) {
    const isOut = Math.random() > 0.5;
    messages.push({
      id: messageIdCounter++,
      date: Math.floor(now - (offset + i) * 600 - Math.random() * 300),
      peer_id: peerId,
      from_id: isOut ? 100 : peerId,
      text: mockMessageTexts[Math.floor(Math.random() * mockMessageTexts.length)],
      random_id: Math.floor(Math.random() * 1000000000),
      out: isOut ? 1 : 0,
      conversation_message_id: offset + i + 1,
      attachments: [],
    });
  }

  return messages.sort((a, b) => a.date - b.date);
}

// ==========================================
// CONVERSATIONS
// ==========================================

function generateMockConversations(count: number, offset: number): VKConversationWithLastMessage[] {
  const conversations: VKConversationWithLastMessage[] = [];
  const now = Date.now() / 1000;

  for (let i = offset; i < offset + count && i < mockUsers.length - 1; i++) {
    const user = mockUsers[i + 1]; // Skip "current user"
    const unreadCount = Math.random() > 0.7 ? Math.floor(Math.random() * 5) + 1 : 0;

    const conversation: VKConversation = {
      peer: {
        id: user.id,
        type: "user",
        local_id: user.id,
      },
      in_read: messageIdCounter - unreadCount,
      out_read: messageIdCounter,
      last_message_id: messageIdCounter,
      unread_count: unreadCount,
      can_write: { allowed: true },
    };

    const lastMessage: VKMessage = {
      id: messageIdCounter++,
      date: Math.floor(now - i * 3600 - Math.random() * 1800),
      peer_id: user.id,
      from_id: Math.random() > 0.5 ? 100 : user.id,
      text: mockMessageTexts[Math.floor(Math.random() * mockMessageTexts.length)],
      random_id: Math.floor(Math.random() * 1000000000),
      out: Math.random() > 0.5 ? 1 : 0,
      conversation_message_id: i + 1,
      attachments: [],
    };

    conversations.push({ conversation, last_message: lastMessage });
  }

  return conversations;
}

// ==========================================
// AUDIO
// ==========================================

const mockAudioTracks: VKAudio[] = [
  {
    id: 1,
    owner_id: 100,
    artist: "The Beatles",
    title: "Here Comes The Sun",
    duration: 185,
    url: "",
    date: Date.now() / 1000,
    genre_id: 1,
  },
  {
    id: 2,
    owner_id: 100,
    artist: "Queen",
    title: "Bohemian Rhapsody",
    duration: 354,
    url: "",
    date: Date.now() / 1000,
    genre_id: 1,
  },
  {
    id: 3,
    owner_id: 100,
    artist: "Pink Floyd",
    title: "Comfortably Numb",
    duration: 382,
    url: "",
    date: Date.now() / 1000,
    genre_id: 8,
  },
  {
    id: 4,
    owner_id: 100,
    artist: "Led Zeppelin",
    title: "Stairway to Heaven",
    duration: 482,
    url: "",
    date: Date.now() / 1000,
    genre_id: 1,
  },
  {
    id: 5,
    owner_id: 100,
    artist: "Nirvana",
    title: "Smells Like Teen Spirit",
    duration: 301,
    url: "",
    date: Date.now() / 1000,
    genre_id: 8,
  },
  {
    id: 6,
    owner_id: 100,
    artist: "Imagine Dragons",
    title: "Believer",
    duration: 204,
    url: "",
    date: Date.now() / 1000,
    genre_id: 1,
  },
  {
    id: 7,
    owner_id: 100,
    artist: "Linkin Park",
    title: "Numb",
    duration: 187,
    url: "",
    date: Date.now() / 1000,
    genre_id: 8,
  },
  {
    id: 8,
    owner_id: 100,
    artist: "Coldplay",
    title: "Viva La Vida",
    duration: 242,
    url: "",
    date: Date.now() / 1000,
    genre_id: 1,
  },
  {
    id: 9,
    owner_id: 100,
    artist: "Radiohead",
    title: "Creep",
    duration: 238,
    url: "",
    date: Date.now() / 1000,
    genre_id: 8,
  },
  {
    id: 10,
    owner_id: 100,
    artist: "The Killers",
    title: "Mr. Brightside",
    duration: 222,
    url: "",
    date: Date.now() / 1000,
    genre_id: 1,
  },
];

const mockPlaylists: VKAudioPlaylist[] = [
  {
    id: 1,
    owner_id: 100,
    type: 0,
    title: "Мои любимые",
    description: "Лучшие треки",
    count: 25,
    followers: 0,
    plays: 150,
    create_time: Date.now() / 1000 - 86400 * 30,
    update_time: Date.now() / 1000,
    access_key: "abc123",
  },
  {
    id: 2,
    owner_id: 100,
    type: 0,
    title: "Для работы",
    description: "Фоновая музыка",
    count: 50,
    followers: 0,
    plays: 300,
    create_time: Date.now() / 1000 - 86400 * 60,
    update_time: Date.now() / 1000 - 86400,
    access_key: "def456",
  },
  {
    id: 3,
    owner_id: 100,
    type: 0,
    title: "Рок классика",
    description: "Легенды рока",
    count: 100,
    followers: 0,
    plays: 500,
    create_time: Date.now() / 1000 - 86400 * 90,
    update_time: Date.now() / 1000 - 86400 * 7,
    access_key: "ghi789",
  },
];

// ==========================================
// NEWSFEED
// ==========================================

function generateMockNewsfeedItems(count: number): VKNewsfeedItem[] {
  const items: VKNewsfeedItem[] = [];
  const now = Date.now() / 1000;
  const postTexts = [
    "Сегодня отличный день для новых начинаний! 🌟",
    "Только что закончил работу над новым проектом. Скоро покажу результат!",
    "Кто ещё смотрит этот сериал? Просто огонь! 🔥",
    "Всем хороших выходных! Отдыхайте и набирайтесь сил 💪",
    "Интересная статья о новых технологиях. Рекомендую почитать.",
    "Вот так выглядит мой рабочий процесс. А как работаете вы?",
    "Новый трек от любимого исполнителя. Слушаю на репите! 🎵",
    "Сходил на выставку современного искусства. Впечатления смешанные...",
    "Готовлю что-то особенное на ужин сегодня 🍳",
    "Погода просто супер! Кто на прогулку? 🌤️",
  ];

  for (let i = 0; i < count; i++) {
    const isGroup = Math.random() > 0.6;
    const source = isGroup
      ? mockGroups[Math.floor(Math.random() * mockGroups.length)]
      : mockUsers[Math.floor(Math.random() * (mockUsers.length - 1)) + 1];

    items.push({
      type: "post",
      source_id: isGroup ? -source.id : source.id,
      date: Math.floor(now - i * 1800 - Math.random() * 900),
      post_id: 1000 + i,
      text: postTexts[Math.floor(Math.random() * postTexts.length)],
      comments: { count: Math.floor(Math.random() * 50) },
      likes: {
        count: Math.floor(Math.random() * 500),
        user_likes: Math.random() > 0.8 ? 1 : 0,
        can_like: 1,
        can_publish: 1,
      },
      reposts: {
        count: Math.floor(Math.random() * 20),
        user_reposted: 0,
      },
      views: { count: Math.floor(Math.random() * 5000) + 100 },
    });
  }

  return items;
}

// ==========================================
// EXPORT FUNCTIONS
// ==========================================

export function getMockUser(): VKUser {
  return mockUsers[1]; // Return "current user"
}

export function getMockUsers(): VKUser[] {
  return mockUsers;
}

export function getMockGroups(): VKGroup[] {
  return mockGroups;
}

export function getMockConversations(offset: number = 0, count: number = 20): VKGetConversationsResponse {
  const conversations = generateMockConversations(count, offset);
  return {
    count: mockUsers.length - 1,
    items: conversations,
    profiles: mockUsers,
    groups: mockGroups,
    unread_count: conversations.filter((c) => c.conversation.unread_count && c.conversation.unread_count > 0).length,
  };
}

export function getMockMessages(peerId: number, offset: number = 0, count: number = 30): VKGetHistoryResponse {
  const messages = generateMockMessages(peerId, count, offset);
  return {
    count: 100,
    items: messages.reverse(), // API returns newest first
    profiles: mockUsers,
  };
}

export function createMockMessage(peerId: number, text: string, isOut: boolean): VKMessage {
  return {
    id: messageIdCounter++,
    date: Math.floor(Date.now() / 1000),
    peer_id: peerId,
    from_id: isOut ? 100 : peerId,
    text,
    random_id: Math.floor(Math.random() * 1000000000),
    out: isOut ? 1 : 0,
    conversation_message_id: messageIdCounter,
    attachments: [],
  };
}

export function getMockNewsfeed(count: number = 30, startFrom?: string): VKNewsfeedResponse {
  const offset = startFrom ? parseInt(startFrom, 10) : 0;
  const items = generateMockNewsfeedItems(count);

  return {
    items,
    profiles: mockUsers,
    groups: mockGroups,
    next_from: offset + count < 100 ? String(offset + count) : undefined,
  };
}

export function getMockAudio(offset: number = 0, count: number = 50): VKGetAudioResponse {
  const items = mockAudioTracks.slice(offset, offset + count);
  return {
    count: mockAudioTracks.length,
    items,
  };
}

export function getMockPlaylists(): VKGetPlaylistsResponse {
  return {
    count: mockPlaylists.length,
    items: mockPlaylists,
  };
}

export function searchMockAudio(query: string): VKAudio[] {
  const q = query.toLowerCase();
  return mockAudioTracks.filter(
    (t) => t.artist.toLowerCase().includes(q) || t.title.toLowerCase().includes(q)
  );
}

export function getMockFriends(offset: number = 0, count: number = 50): VKGetFriendsResponse {
  const friends = mockUsers.slice(2); // Skip "Durov" and "current user"
  const items = friends.slice(offset, offset + count);
  return {
    count: friends.length,
    items,
  };
}

export function getMockOnlineFriends(): number[] {
  return mockUsers
    .filter((u) => u.id !== 100 && u.online === 1)
    .map((u) => u.id);
}
