import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/database'; // We'll define this later

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Helper functions for common operations
export const api = {
  // Auth
  signUp: async (email: string, password: string) => {
    return await supabase.auth.signUp({ email, password });
  },

  signIn: async (email: string, password: string) => {
    return await supabase.auth.signInWithPassword({ email, password });
  },

  signOut: async () => {
    return await supabase.auth.signOut();
  },

  // Products
  getProducts: async () => {
    return await supabase
      .from('products')
      .select('*')
      .eq('is_available', true);
  },

  getProductById: async (id: string) => {
    return await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();
  },

  // Orders
  createOrder: async (order: any) => {
    return await supabase
      .from('orders')
      .insert(order)
      .select()
      .single();
  },

  getUserOrders: async (userId: string) => {
    return await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
  },

  updateOrderStatus: async (orderId: string, status: string) => {
    return await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId);
  },

  // Real-time subscriptions
  subscribeToOrderUpdates: (orderId: string, callback: (payload: any) => void) => {
    return supabase
      .channel(`order-${orderId}`)
      .on('postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`
        },
        callback
      )
      .subscribe();
  },
};