
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Search, MessageCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Conversation, getUserConversations, subscribeToConversations } from '@/lib/supabase';
import { formatDistanceToNow } from 'date-fns';

interface ConversationListProps {
  onSelectConversation: (conversation: Conversation) => void;
  selectedConversationId?: string;
}

export default function ConversationList({ onSelectConversation, selectedConversationId }: ConversationListProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { profile } = useAuth();

  useEffect(() => {
    const loadConversations = async () => {
      const data = await getUserConversations();
      setConversations(data);
    };
    
    loadConversations();
    
    // Set up realtime subscription if user is logged in
    if (profile?.id) {
      const unsubscribe = subscribeToConversations(profile.id, (updatedConversation) => {
        setConversations(prevConversations => {
          const index = prevConversations.findIndex(c => c.id === updatedConversation.id);
          if (index >= 0) {
            // Update existing conversation
            const newConversations = [...prevConversations];
            newConversations[index] = { ...newConversations[index], ...updatedConversation };
            return newConversations;
          } else {
            // Add new conversation to the beginning of the list
            return [updatedConversation, ...prevConversations];
          }
        });
      });
      
      return () => unsubscribe();
    }
  }, [profile?.id]);

  const filteredConversations = searchTerm 
    ? conversations.filter(c => 
        c.salon?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.booking_reference && c.booking_reference.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    : conversations;

  // Get unread count based on user role
  const getUnreadCount = (conversation: Conversation) => {
    if (!profile) return 0;
    
    if (profile.role === 'hairdresser') {
      return conversation.hairdresser_unread || 0;
    } else {
      return conversation.salon_owner_unread || 0;
    }
  };

  return (
    <Card className="shadow-none border-0 lg:border">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <MessageCircle className="h-5 w-5 mr-2" />
          Messages
        </CardTitle>
        <CardDescription>
          Your conversations with {profile?.role === 'salon_owner' ? 'hairdressers' : 'salon owners'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search"
              aria-label="Search conversations"
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          {filteredConversations.length === 0 && (
            <div className="text-center py-4 text-muted-foreground">
              No conversations found
            </div>
          )}
          
          {filteredConversations.map((conversation) => {
            const unreadCount = getUnreadCount(conversation);
            const salonName = conversation.salon?.name || 'Unnamed Salon';
            const timeAgo = formatDistanceToNow(new Date(conversation.last_message_at), { addSuffix: true });
            const isSelected = selectedConversationId === conversation.id;
            
            return (
              <Button
                key={conversation.id}
                variant={isSelected ? "default" : "ghost"}
                className={`w-full justify-start py-6 px-4 h-auto ${isSelected ? "" : "hover:bg-accent/5"}`}
                onClick={() => onSelectConversation(conversation)}
              >
                <div className="flex items-start w-full">
                  <Avatar className="h-10 w-10 mr-3">
                    <AvatarFallback>
                      {salonName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <p className="font-medium truncate">{salonName}</p>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-1">
                        {timeAgo}
                      </span>
                    </div>
                    {conversation.booking_reference && (
                      <p className="text-xs text-muted-foreground truncate mt-1">
                        Ref: {conversation.booking_reference}
                      </p>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <div className="ml-2 bg-primary text-primary-foreground rounded-full h-5 min-w-5 flex items-center justify-center text-xs px-1">
                      {unreadCount}
                    </div>
                  )}
                </div>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
