import { supabase } from '@/integrations/supabase/client';
import { Conversation, Message } from './types';

// Get conversations for the current user
export async function getUserConversations(): Promise<Conversation[]> {
  try {
    const { data: currentUser } = await supabase.auth.getUser();
    if (!currentUser?.user) return [];

    const { data, error } = await supabase
      .from('conversations')
      .select('*, salon:salon_id(*)')
      .or(`hairdresser_id.eq.${currentUser.user.id},salon_owner_id.eq.${currentUser.user.id}`)
      .order('last_message_at', { ascending: false });

    if (error) {
      console.error('Error fetching conversations:', error);
      return [];
    }

    return data as unknown as Conversation[];
  } catch (err) {
    console.error('Unexpected error fetching conversations:', err);
    return [];
  }
}

// Get messages for a specific conversation
export async function getConversationMessages(conversationId: string): Promise<Message[]> {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching messages:', error);
      return [];
    }

    return data as unknown as Message[];
  } catch (err) {
    console.error('Unexpected error fetching messages:', err);
    return [];
  }
}

// Send a new message in a conversation
export async function sendMessage(conversationId: string, content: string): Promise<{ success: boolean, message?: Message, error?: any }> {
  try {
    const { data: currentUser } = await supabase.auth.getUser();
    if (!currentUser?.user) {
      return { success: false, error: 'User not authenticated' };
    }

    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: currentUser.user.id,
        content
      })
      .select()
      .single();

    if (error) {
      console.error('Error sending message:', error);
      return { success: false, error };
    }

    return { success: true, message: data as unknown as Message };
  } catch (err) {
    console.error('Unexpected error sending message:', err);
    return { success: false, error: err };
  }
}

// Create a new conversation
export async function createConversation(
  salonId: string, 
  salonOwnerId: string, 
  bookingReference?: string
): Promise<{ success: boolean, conversation?: Conversation, error?: any }> {
  try {
    const { data: currentUser } = await supabase.auth.getUser();
    if (!currentUser?.user) {
      return { success: false, error: 'User not authenticated' };
    }

    const { data: conversationData, error: conversationError } = await supabase
      .from('conversations')
      .insert({
        salon_id: salonId,
        salon_owner_id: salonOwnerId,
        hairdresser_id: currentUser.user.id,
        booking_reference: bookingReference
      })
      .select('*, salon:salon_id(*)')
      .single();

    if (conversationError) {
      console.error('Error creating conversation:', conversationError);
      return { success: false, error: conversationError };
    }

    return { success: true, conversation: conversationData as unknown as Conversation };
  } catch (err) {
    console.error('Unexpected error creating conversation:', err);
    return { success: false, error: err };
  }
}

// Mark all messages in a conversation as read
export async function markConversationAsRead(conversationId: string): Promise<boolean> {
  try {
    const { data: currentUser } = await supabase.auth.getUser();
    if (!currentUser?.user) return false;

    const { error } = await supabase.rpc('reset_unread_count', {
      _conversation_id: conversationId,
      _user_id: currentUser.user.id
    });

    if (error) {
      console.error('Error marking conversation as read:', error);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Unexpected error marking conversation as read:', err);
    return false;
  }
}

// Set up a realtime subscription for new messages in a conversation
export function subscribeToMessages(conversationId: string, callback: (message: Message) => void) {
  const channel = supabase
    .channel(`messages:${conversationId}`)
    .on('postgres_changes', { 
      event: 'INSERT', 
      schema: 'public', 
      table: 'messages',
      filter: `conversation_id=eq.${conversationId}`
    }, (payload) => {
      callback(payload.new as unknown as Message);
    })
    .subscribe();

  // Return unsubscribe function
  return () => {
    supabase.removeChannel(channel);
  };
}

// Set up a realtime subscription for conversation updates
export function subscribeToConversations(userId: string, callback: (conversation: Conversation) => void) {
  const channel = supabase
    .channel(`conversations:${userId}`)
    .on('postgres_changes', { 
      event: 'UPDATE', 
      schema: 'public', 
      table: 'conversations',
      filter: `hairdresser_id=eq.${userId},salon_owner_id=eq.${userId}`
    }, (payload) => {
      callback(payload.new as unknown as Conversation);
    })
    .subscribe();

  // Return unsubscribe function
  return () => {
    supabase.removeChannel(channel);
  };
}

// Start conversation, send salon owner notification, and navigate to the chat page
export async function startConversationAndNavigate(
  salonId: string,
  salonOwnerId: string,
  bookingReference: string,
  navigate: (path: string) => void
): Promise<void> {
  try {
    const { success, conversation, error } = await createConversation(
      salonId,
      salonOwnerId,
      bookingReference
    );
    
    if (success && conversation) {
      // After successful conversation creation, send salon owner notification
      // if this is related to a booking (has a bookingReference)
      if (bookingReference && bookingReference.startsWith('Booking-')) {
        try {
          const { error: notifyError } = await supabase.functions.invoke("send-salon-owner-notification", {
            body: {
              conversationId: conversation.id,
              bookingReference,
              salonId
            },
          });
          
          if (notifyError) {
            console.error('Failed to send salon owner notification:', notifyError);
          } else {
            console.log('Salon owner notification sent successfully');
          }
        } catch (notifyErr) {
          console.error('Error sending salon owner notification:', notifyErr);
        }
      }
      
      navigate(`/messages?conversation=${conversation.id}`);
    } else {
      throw error || new Error('Failed to create conversation');
    }
  } catch (error) {
    console.error('Error starting conversation:', error);
    throw error;
  }
}
