export type ScreenName =
  | 'onboarding'
  | 'home'
  | 'categories'
  | 'detail'
  | 'enroll'
  | 'chat'
  | 'profile';

export type ListingStatus = '판매중' | '예약중' | '거래완료';

export interface Listing {
  id: string;
  title: string;
  description: string;
  price_krw: number;
  original_price_krw: number | null;
  category: string;
  major_tag: string;
  condition_status: string;
  seller_name: string;
  seller_major_year: string;
  seller_manner_score: number;
  campus_zone: string;
  preferred_zones: string[];
  priority_free_time: boolean;
  urgency_badge: string | null;
  likes_count: number;
  views_count: number;
  status: ListingStatus;
  image_url: string | null;
  images: string[];
  created_at: string;
}

export interface PraiseTag {
  label: string;
  count: number;
  tone: 'indigo' | 'blue' | 'orange' | 'emerald';
}

export interface StudentProfile {
  id: string;
  student_id: string;
  nickname: string;
  department: string;
  admission_year: string;
  bio: string;
  manner_score: number;
  trade_count: number;
  review_count: number;
  response_rate: number;
  is_verified: boolean;
  praise_tags: PraiseTag[];
  escrow_bank?: string;
  escrow_account?: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  listing_id: string;
  room_id: string;
  sender_name: string;
  sender_role: 'me' | 'partner' | 'system';
  message: string;
  message_type: 'text' | 'image' | 'appointment';
  appointment_time?: string | null;
  appointment_place?: string | null;
  image_url?: string | null;
  created_at: string;
}

export interface ChatRoom {
  id: string;
  listing_id: string;
  listing_title: string;
  listing_price_krw: number;
  listing_status: string;
  listing_image_url: string | null;
  partner_name: string;
  partner_major_year: string;
  partner_manner_score: number;
  partner_grade: string;
  last_message: string;
  updated_at: string;
}

export interface ReportPayload {
  id?: string;
  reporter_name: string;
  target_user_name: string;
  reason: string;
  details: string;
  listing_id?: string | null;
  created_at?: string;
}

export interface ReviewItem {
  id: string;
  reviewer_name: string;
  reviewer_major: string;
  rating: number;
  comment: string;
  item_title: string;
  created_at: string;
}
