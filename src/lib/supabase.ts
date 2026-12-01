import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ChatMessage, Listing, ListingStatus, ReportPayload, StudentProfile } from '../types/market';

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
    reader.readAsDataURL(file);
  });
}

export class MarketService {
  private client: SupabaseClient | null = null;
  public readonly isConfigured: boolean;

  constructor(supabaseUrl: string, supabaseAnonKey: string) {
    const hasValidKey =
      Boolean(supabaseUrl) &&
      Boolean(supabaseAnonKey) &&
      !supabaseAnonKey.startsWith('YOUR_') &&
      supabaseAnonKey.length > 20;

    this.isConfigured = hasValidKey;
    if (hasValidKey) {
      this.client = createClient(supabaseUrl, supabaseAnonKey);
    }
  }

  async fetchListings(): Promise<Listing[] | null> {
    if (!this.client) return null;
    try {
      const { data, error } = await this.client
        .from('listings')
        .select(
          'id, title, description, price_krw, original_price_krw, category, major_tag, condition_status, seller_name, seller_major_year, seller_manner_score, campus_zone, preferred_zones, priority_free_time, urgency_badge, likes_count, views_count, status, image_url, images, created_at'
        )
        .order('created_at', { ascending: false });

      if (error || !data) {
        console.warn('[Supabase] fetchListings fallback:', error?.message);
        return null;
      }

      return data.map((row) => ({
        ...row,
        preferred_zones: Array.isArray(row.preferred_zones) ? row.preferred_zones : [],
        images: Array.isArray(row.images) ? row.images : row.image_url ? [row.image_url] : [],
        priority_free_time: Boolean(row.priority_free_time),
        likes_count: Number(row.likes_count ?? 0),
        views_count: Number(row.views_count ?? 0),
        price_krw: Number(row.price_krw ?? 0),
        seller_manner_score: Number(row.seller_manner_score ?? 4.4),
      })) as Listing[];
    } catch (err) {
      console.warn('[Supabase] fetchListings error:', err);
      return null;
    }
  }

  async uploadListingImage(file: File): Promise<string> {
    if (!this.client) {
      return fileToDataUrl(file);
    }

    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const safePath = `listings/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: uploadError } = await this.client.storage
        .from('listing-images')
        .upload(safePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type || 'image/jpeg',
        });

      if (uploadError) {
        console.warn('[Supabase] storage upload fallback to Data URL:', uploadError.message);
        return fileToDataUrl(file);
      }

      const { data } = this.client.storage.from('listing-images').getPublicUrl(safePath);
      if (data?.publicUrl) {
        return data.publicUrl;
      }
      return fileToDataUrl(file);
    } catch (err) {
      console.warn('[Supabase] uploadListingImage error:', err);
      return fileToDataUrl(file);
    }
  }

  async createListing(payload: Omit<Listing, 'id' | 'created_at'>): Promise<Listing | null> {
    if (!this.client) return null;
    try {
      const insertRow = {
        title: payload.title,
        description: payload.description,
        price_krw: payload.price_krw,
        original_price_krw: payload.original_price_krw,
        category: payload.category,
        major_tag: payload.major_tag,
        condition_status: payload.condition_status,
        seller_name: payload.seller_name,
        seller_major_year: payload.seller_major_year,
        seller_manner_score: payload.seller_manner_score,
        campus_zone: payload.campus_zone,
        preferred_zones: payload.preferred_zones,
        priority_free_time: payload.priority_free_time,
        urgency_badge: payload.urgency_badge,
        likes_count: payload.likes_count,
        views_count: payload.views_count,
        status: payload.status,
        image_url: payload.image_url,
        images: payload.images,
      };

      const { data, error } = await this.client
        .from('listings')
        .insert(insertRow)
        .select(
          'id, title, description, price_krw, original_price_krw, category, major_tag, condition_status, seller_name, seller_major_year, seller_manner_score, campus_zone, preferred_zones, priority_free_time, urgency_badge, likes_count, views_count, status, image_url, images, created_at'
        )
        .single();

      if (error || !data) {
        console.warn('[Supabase] createListing fallback:', error?.message);
        return null;
      }
      return data as Listing;
    } catch (err) {
      console.warn('[Supabase] createListing error:', err);
      return null;
    }
  }

  async updateListingFields(
    id: string,
    patch: Partial<Pick<Listing, 'likes_count' | 'views_count' | 'status' | 'campus_zone'>>
  ): Promise<void> {
    if (!this.client) return;
    try {
      await this.client.from('listings').update(patch).eq('id', id);
    } catch (err) {
      console.warn('[Supabase] updateListingFields error:', err);
    }
  }

  async updateListingStatus(id: string, status: ListingStatus): Promise<void> {
    await this.updateListingFields(id, { status });
  }

  async upsertStudentProfile(profile: StudentProfile): Promise<void> {
    if (!this.client) return;
    try {
      await this.client.from('student_profiles').upsert(
        {
          id: profile.id,
          student_id: profile.student_id,
          nickname: profile.nickname,
          department: profile.department,
          admission_year: profile.admission_year,
          bio: profile.bio,
          manner_score: profile.manner_score,
          trade_count: profile.trade_count,
          review_count: profile.review_count,
          response_rate: profile.response_rate,
          is_verified: profile.is_verified,
          praise_tags: profile.praise_tags,
        },
        { onConflict: 'id' }
      );
    } catch (err) {
      console.warn('[Supabase] upsertStudentProfile error:', err);
    }
  }

  async fetchChatMessages(roomId: string): Promise<ChatMessage[] | null> {
    if (!this.client) return null;
    try {
      const { data, error } = await this.client
        .from('chat_messages')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true });

      if (error || !data || data.length === 0) return null;
      return data as ChatMessage[];
    } catch (err) {
      console.warn('[Supabase] fetchChatMessages error:', err);
      return null;
    }
  }

  async sendChatMessage(message: Omit<ChatMessage, 'id' | 'created_at'>): Promise<ChatMessage | null> {
    if (!this.client) return null;
    try {
      const { data, error } = await this.client
        .from('chat_messages')
        .insert({
          listing_id: message.listing_id,
          room_id: message.room_id,
          sender_name: message.sender_name,
          sender_role: message.sender_role,
          message: message.message,
          message_type: message.message_type,
          appointment_time: message.appointment_time ?? null,
          appointment_place: message.appointment_place ?? null,
          image_url: message.image_url ?? null,
        })
        .select('*')
        .single();

      if (error || !data) return null;
      return data as ChatMessage;
    } catch (err) {
      console.warn('[Supabase] sendChatMessage error:', err);
      return null;
    }
  }

  async submitReport(report: ReportPayload): Promise<boolean> {
    if (!this.client) return true;
    try {
      const { error } = await this.client.from('reports').insert({
        reporter_name: report.reporter_name,
        target_user_name: report.target_user_name,
        reason: report.reason,
        details: report.details,
        listing_id: report.listing_id ?? null,
      });
      if (error) {
        console.warn('[Supabase] submitReport fallback:', error.message);
      }
      return true;
    } catch (err) {
      console.warn('[Supabase] submitReport error:', err);
      return true;
    }
  }
}
