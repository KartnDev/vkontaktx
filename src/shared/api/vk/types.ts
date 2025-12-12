/**
 * VK API Types
 * ============
 *
 * TypeScript types for all VK API responses.
 * Based on VK API version 5.199
 */

// ==========================================
// BASE TYPES
// ==========================================

/** Boolean represented as 0 or 1 in VK API */
export type VKBoolean = 0 | 1;

/** List response with count and items */
export interface VKListResponse<T> {
  count: number;
  items: T[];
}

/** Extended list response with profiles and groups */
export interface VKExtendedListResponse<T> extends VKListResponse<T> {
  profiles?: VKUser[];
  groups?: VKGroup[];
}

// ==========================================
// USER
// ==========================================

export interface VKUser {
  id: number;
  first_name: string;
  last_name: string;
  deactivated?: "deleted" | "banned";
  is_closed?: boolean;
  can_access_closed?: boolean;

  // Optional fields (need to be requested via fields param)
  photo_50?: string;
  photo_100?: string;
  photo_200?: string;
  photo_max_orig?: string;
  online?: VKBoolean;
  online_mobile?: VKBoolean;
  online_app?: number;
  last_seen?: {
    time: number;
    platform: number;
  };
  status?: string;
  verified?: VKBoolean;
  sex?: 0 | 1 | 2; // 0 - not specified, 1 - female, 2 - male
  bdate?: string;
  city?: {
    id: number;
    title: string;
  };
  country?: {
    id: number;
    title: string;
  };
  home_town?: string;
  domain?: string;
  screen_name?: string;
  followers_count?: number;
  friend_status?: 0 | 1 | 2 | 3; // 0 - not friend, 1 - request sent, 2 - incoming request, 3 - friend
  common_count?: number;
}

// ==========================================
// GROUP
// ==========================================

export interface VKGroup {
  id: number;
  name: string;
  screen_name: string;
  is_closed: 0 | 1 | 2; // 0 - open, 1 - closed, 2 - private
  type: "group" | "page" | "event";
  is_admin?: VKBoolean;
  is_member?: VKBoolean;
  is_advertiser?: VKBoolean;
  photo_50?: string;
  photo_100?: string;
  photo_200?: string;
  deactivated?: "deleted" | "banned";
  description?: string;
  members_count?: number;
  verified?: VKBoolean;
}

// ==========================================
// MESSAGES
// ==========================================

export interface VKMessage {
  id: number;
  date: number;
  peer_id: number;
  from_id: number;
  text: string;
  random_id: number;
  out: VKBoolean;
  conversation_message_id: number;

  // Optional
  attachments?: VKAttachment[];
  important?: boolean;
  is_hidden?: boolean;
  payload?: string;
  fwd_messages?: VKMessage[];
  reply_message?: VKMessage;
  action?: VKMessageAction;

  // For chats
  admin_author_id?: number;
  is_cropped?: boolean;
  members_count?: number;
  update_time?: number;
  was_listened?: boolean;
  pinned_at?: number;

  // Keyboard
  keyboard?: VKKeyboard;
}

export interface VKMessageAction {
  type:
    | "chat_photo_update"
    | "chat_photo_remove"
    | "chat_create"
    | "chat_title_update"
    | "chat_invite_user"
    | "chat_kick_user"
    | "chat_pin_message"
    | "chat_unpin_message"
    | "chat_invite_user_by_link"
    | "conversation_style_update";
  member_id?: number;
  text?: string;
  email?: string;
  photo?: {
    photo_50: string;
    photo_100: string;
    photo_200: string;
  };
  conversation_message_id?: number;
}

export interface VKKeyboard {
  one_time: boolean;
  inline?: boolean;
  buttons: VKKeyboardButton[][];
}

export interface VKKeyboardButton {
  action: {
    type: "text" | "open_link" | "location" | "vkpay" | "open_app" | "callback";
    label?: string;
    link?: string;
    payload?: string;
    hash?: string;
  };
  color?: "primary" | "secondary" | "negative" | "positive";
}

export interface VKConversation {
  peer: {
    id: number;
    type: "user" | "chat" | "group" | "email";
    local_id: number;
  };
  in_read: number;
  out_read: number;
  last_message_id: number;
  unread_count?: number;

  // Chat settings (for group chats)
  chat_settings?: VKChatSettings;

  can_write?: {
    allowed: boolean;
    reason?: number;
  };

  // Push settings
  push_settings?: {
    disabled_until?: number;
    disabled_forever?: boolean;
    no_sound?: boolean;
  };

  // Important
  important?: boolean;
  unanswered?: boolean;
}

export interface VKChatSettings {
  title: string;
  members_count: number;
  owner_id: number;
  state: "in" | "kicked" | "left";
  photo?: {
    photo_50: string;
    photo_100: string;
    photo_200: string;
  };
  active_ids: number[];
  is_group_channel?: boolean;
  acl?: {
    can_change_info: boolean;
    can_change_invite_link: boolean;
    can_change_pin: boolean;
    can_invite: boolean;
    can_promote_users: boolean;
    can_see_invite_link: boolean;
    can_moderate: boolean;
    can_copy_chat: boolean;
    can_call: boolean;
    can_use_mass_mentions: boolean;
    can_change_style: boolean;
  };
  permissions?: {
    invite: "owner" | "owner_and_admins" | "all";
    change_info: "owner" | "owner_and_admins" | "all";
    change_pin: "owner" | "owner_and_admins" | "all";
    use_mass_mentions: "owner" | "owner_and_admins" | "all";
    see_invite_link: "owner" | "owner_and_admins" | "all";
    call: "owner" | "owner_and_admins" | "all";
    change_admins: "owner" | "owner_and_admins";
  };
}

export interface VKConversationWithLastMessage {
  conversation: VKConversation;
  last_message: VKMessage;
}

// ==========================================
// ATTACHMENTS
// ==========================================

export interface VKAttachment {
  type: "photo" | "video" | "audio" | "doc" | "link" | "sticker" | "wall" | "wall_reply" | "gift" | "audio_message" | "graffiti" | "poll";
  photo?: VKPhoto;
  video?: VKVideo;
  audio?: VKAudio;
  doc?: VKDoc;
  link?: VKLink;
  sticker?: VKSticker;
  wall?: VKPost;
  wall_reply?: VKComment;
  gift?: VKGift;
  audio_message?: VKAudioMessage;
  graffiti?: VKGraffiti;
  poll?: VKPoll;
}

export interface VKPhoto {
  id: number;
  album_id: number;
  owner_id: number;
  user_id?: number;
  text: string;
  date: number;
  sizes: VKPhotoSize[];
  width?: number;
  height?: number;
  access_key?: string;
}

export interface VKPhotoSize {
  type: "s" | "m" | "x" | "o" | "p" | "q" | "r" | "y" | "z" | "w";
  url: string;
  width: number;
  height: number;
}

export interface VKVideo {
  id: number;
  owner_id: number;
  title: string;
  description?: string;
  duration: number;
  image: VKVideoImage[];
  first_frame?: VKVideoImage[];
  date: number;
  adding_date?: number;
  views: number;
  comments?: number;
  player?: string;
  platform?: string;
  can_add?: VKBoolean;
  is_private?: VKBoolean;
  access_key?: string;
  processing?: VKBoolean;
  live?: VKBoolean;
  upcoming?: VKBoolean;
  is_favorite?: boolean;
}

export interface VKVideoImage {
  height: number;
  width: number;
  url: string;
  with_padding?: VKBoolean;
}

export interface VKAudio {
  id: number;
  owner_id: number;
  artist: string;
  title: string;
  duration: number;
  url: string;
  lyrics_id?: number;
  album_id?: number;
  genre_id?: number;
  date: number;
  no_search?: VKBoolean;
  is_hq?: VKBoolean;
  is_explicit?: VKBoolean;
  access_key?: string;

  // Album info
  album?: VKAudioAlbum;

  // For playlists
  main_artists?: VKAudioArtist[];
  featured_artists?: VKAudioArtist[];
  short_videos_allowed?: boolean;
  stories_allowed?: boolean;
  stories_cover_allowed?: boolean;
}

export interface VKAudioAlbum {
  id: number;
  title: string;
  owner_id: number;
  access_key: string;
  thumb?: {
    width: number;
    height: number;
    photo_34?: string;
    photo_68?: string;
    photo_135?: string;
    photo_270?: string;
    photo_300?: string;
    photo_600?: string;
    photo_1200?: string;
  };
}

export interface VKAudioArtist {
  name: string;
  id: string;
  domain: string;
}

export interface VKAudioPlaylist {
  id: number;
  owner_id: number;
  type: number;
  title: string;
  description: string;
  count: number;
  followers: number;
  plays: number;
  create_time: number;
  update_time: number;
  genres?: Array<{ id: number; name: string }>;
  is_following?: boolean;
  photo?: {
    width: number;
    height: number;
    photo_34?: string;
    photo_68?: string;
    photo_135?: string;
    photo_270?: string;
    photo_300?: string;
    photo_600?: string;
    photo_1200?: string;
  };
  thumbs?: Array<{
    width: number;
    height: number;
    photo_34?: string;
    photo_68?: string;
    photo_135?: string;
    photo_270?: string;
    photo_300?: string;
    photo_600?: string;
    photo_1200?: string;
  }>;
  access_key: string;
  album_type?: "main_only" | "main_feat";
  main_artists?: VKAudioArtist[];
  original?: {
    owner_id: number;
    playlist_id: number;
    access_key: string;
  };
}

export interface VKDoc {
  id: number;
  owner_id: number;
  title: string;
  size: number;
  ext: string;
  url: string;
  date: number;
  type: number; // 1 - text, 2 - archive, 3 - gif, 4 - image, 5 - audio, 6 - video, 7 - ebook, 8 - unknown
  preview?: {
    photo?: {
      sizes: VKPhotoSize[];
    };
    graffiti?: {
      src: string;
      width: number;
      height: number;
    };
    audio_message?: {
      duration: number;
      waveform: number[];
      link_ogg: string;
      link_mp3: string;
    };
  };
  access_key?: string;
}

export interface VKLink {
  url: string;
  title: string;
  caption?: string;
  description?: string;
  photo?: VKPhoto;
  product?: {
    price: {
      amount: number;
      currency: {
        id: number;
        name: string;
      };
      text: string;
    };
  };
  button?: {
    title: string;
    action: {
      type: string;
      url: string;
    };
  };
  preview_page?: string;
  preview_url?: string;
}

export interface VKSticker {
  product_id: number;
  sticker_id: number;
  images: Array<{
    url: string;
    width: number;
    height: number;
  }>;
  images_with_background: Array<{
    url: string;
    width: number;
    height: number;
  }>;
  animation_url?: string;
  is_allowed?: boolean;
}

export interface VKGift {
  id: number;
  thumb_256: string;
  thumb_96: string;
  thumb_48: string;
}

export interface VKAudioMessage {
  id: number;
  owner_id: number;
  duration: number;
  waveform: number[];
  link_ogg: string;
  link_mp3: string;
  access_key?: string;
  transcript_state?: "done" | "in_progress" | "error";
  transcript?: string;
}

export interface VKGraffiti {
  id: number;
  owner_id: number;
  url: string;
  width: number;
  height: number;
  access_key?: string;
}

export interface VKPoll {
  id: number;
  owner_id: number;
  created: number;
  question: string;
  votes: number;
  answers: Array<{
    id: number;
    text: string;
    votes: number;
    rate: number;
  }>;
  anonymous: boolean;
  multiple: boolean;
  answer_ids?: number[];
  end_date: number;
  closed: boolean;
  is_board: boolean;
  can_edit: boolean;
  can_vote: boolean;
  can_report: boolean;
  can_share: boolean;
  author_id?: number;
  photo?: VKPhoto;
  background?: {
    id: number;
    type: "gradient" | "tile";
    angle?: number;
    color: string;
    width?: number;
    height?: number;
    images?: VKPhotoSize[];
    points?: Array<{
      position: number;
      color: string;
    }>;
  };
  friends?: VKUser[];
}

// ==========================================
// WALL
// ==========================================

export interface VKPost {
  id: number;
  owner_id: number;
  from_id: number;
  created_by?: number;
  date: number;
  text: string;
  reply_owner_id?: number;
  reply_post_id?: number;
  friends_only?: VKBoolean;
  comments: {
    count: number;
    can_post?: VKBoolean;
    groups_can_post?: boolean;
    can_close?: boolean;
    can_open?: boolean;
  };
  copyright?: {
    id: number;
    link: string;
    name: string;
    type: string;
  };
  likes: {
    count: number;
    user_likes: VKBoolean;
    can_like: VKBoolean;
    can_publish: VKBoolean;
  };
  reposts: {
    count: number;
    user_reposted: VKBoolean;
  };
  views?: {
    count: number;
  };
  post_type: "post" | "copy" | "reply" | "postpone" | "suggest";
  post_source?: {
    type: "vk" | "widget" | "api" | "rss" | "sms" | "mvk";
    platform?: "android" | "iphone" | "wphone";
    data?: string;
    url?: string;
  };
  attachments?: VKAttachment[];
  geo?: {
    type: string;
    coordinates: string;
    place?: {
      id: number;
      title: string;
      latitude: number;
      longitude: number;
      created: number;
      icon: string;
      country: string;
      city: string;
    };
  };
  signer_id?: number;
  copy_history?: VKPost[];
  can_pin?: VKBoolean;
  can_delete?: VKBoolean;
  can_edit?: VKBoolean;
  is_pinned?: VKBoolean;
  marked_as_ads?: VKBoolean;
  is_favorite?: boolean;
  donut?: {
    is_donut: boolean;
    paid_duration?: number;
    placeholder?: string;
    can_publish_free_copy?: boolean;
    edit_mode?: "all" | "duration";
  };
  postponed_id?: number;
}

export interface VKComment {
  id: number;
  from_id: number;
  date: number;
  text: string;
  reply_to_user?: number;
  reply_to_comment?: number;
  attachments?: VKAttachment[];
  parents_stack?: number[];
  thread?: {
    count: number;
    items?: VKComment[];
    can_post?: boolean;
    show_reply_button?: boolean;
    groups_can_post?: boolean;
  };
  likes?: {
    count: number;
    user_likes: VKBoolean;
    can_like: VKBoolean;
  };
}

// ==========================================
// NEWSFEED
// ==========================================

export interface VKNewsfeedItem {
  type: "post" | "photo" | "photo_tag" | "wall_photo" | "friend" | "audio" | "video" | "topic" | "digest" | "stories";
  source_id: number;
  date: number;
  post_id?: number;

  // For posts
  text?: string;
  attachments?: VKAttachment[];
  comments?: { count: number; can_post?: VKBoolean };
  likes?: { count: number; user_likes: VKBoolean; can_like: VKBoolean; can_publish: VKBoolean };
  reposts?: { count: number; user_reposted: VKBoolean };
  views?: { count: number };
  copy_history?: VKPost[];

  // For photos
  photos?: VKListResponse<VKPhoto>;

  // For audio
  audio?: VKListResponse<VKAudio>;

  // For video
  video?: VKListResponse<VKVideo>;

  // For friends
  friends?: VKListResponse<{ user_id: number }>;
}

export interface VKNewsfeedResponse {
  items: VKNewsfeedItem[];
  profiles: VKUser[];
  groups: VKGroup[];
  next_from?: string;
}

// ==========================================
// FRIENDS
// ==========================================

export interface VKFriend extends VKUser {
  lists?: number[];
}

export interface VKFriendOnline {
  online: number[];
  online_mobile: number[];
}

export interface VKFriendRequest {
  user_id: number;
  from?: string;
  mutual?: {
    count: number;
    users: number[];
  };
}

// ==========================================
// LONG POLL
// ==========================================

export interface VKLongPollServer {
  key: string;
  server: string;
  ts: number;
}

export interface VKLongPollResponse {
  ts: number;
  updates: VKLongPollUpdate[];
  failed?: number;
}

export type VKLongPollUpdate =
  | VKLongPollMessageNew
  | VKLongPollMessageEdit
  | VKLongPollMessageRead
  | VKLongPollUserOnline
  | VKLongPollUserOffline
  | VKLongPollTyping
  | VKLongPollUnreadCount;

/** Event code 4: New message */
export interface VKLongPollMessageNew {
  type: 4;
  message_id: number;
  flags: number;
  peer_id: number;
  timestamp: number;
  text: string;
  extra: Record<string, unknown>;
}

/** Event code 5: Message edited */
export interface VKLongPollMessageEdit {
  type: 5;
  message_id: number;
  flags: number;
  peer_id: number;
  timestamp: number;
  text: string;
}

/** Event codes 6/7: Message read */
export interface VKLongPollMessageRead {
  type: 6 | 7;
  peer_id: number;
  local_id: number;
}

/** Event code 8: User online */
export interface VKLongPollUserOnline {
  type: 8;
  user_id: number;
  platform: number;
  timestamp: number;
}

/** Event code 9: User offline */
export interface VKLongPollUserOffline {
  type: 9;
  user_id: number;
  flags: number;
  timestamp: number;
}

/** Event code 63: User typing in chat */
export interface VKLongPollTyping {
  type: 63;
  peer_id: number;
  from_ids: number[];
  total_count: number;
  timestamp: number;
}

/** Event code 80: Unread messages count changed */
export interface VKLongPollUnreadCount {
  type: 80;
  count: number;
}

// ==========================================
// API RESPONSES
// ==========================================

export interface VKGetConversationsResponse extends VKExtendedListResponse<VKConversationWithLastMessage> {
  unread_count?: number;
}

export interface VKGetHistoryResponse extends VKExtendedListResponse<VKMessage> {
  conversations?: VKConversation[];
  in_read?: number;
  out_read?: number;
}

export interface VKGetUsersResponse extends Array<VKUser> {}

export interface VKGetFriendsResponse extends VKListResponse<VKUser> {}

export interface VKGetWallResponse extends VKExtendedListResponse<VKPost> {}

export interface VKGetAudioResponse extends VKListResponse<VKAudio> {}

export interface VKGetPlaylistsResponse extends VKListResponse<VKAudioPlaylist> {}

export interface VKSearchAudioResponse extends VKListResponse<VKAudio> {}

// ==========================================
// EXECUTE RESPONSES
// ==========================================

export interface VKExecuteError {
  method: string;
  error_code: number;
  error_msg: string;
}

export interface VKExecuteResponse<T> {
  response: T;
  execute_errors?: VKExecuteError[];
}
