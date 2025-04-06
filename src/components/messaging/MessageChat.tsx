
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send } from 'lucide-react';
import { Conversation, Message, UserProfile, getConversationMessages, sendMessage, markConversationAsRead, subscribeToMessages } from '@/lib/supabase';
import { format } from 'date-fns';

interface MessageChatProps {
  conversation: Conversation | null;
}

export default function MessageChat({ conversation }: MessageChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { profile } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const loadMessages = async () => {
    if (!conversation) return;
    
    const messagesData = await getConversationMessages(conversation.id);
    setMessages(messagesData);
    
    // Mark conversation as read
    await markConversationAsRead(conversation.id);
  };
  
  useEffect(() => {
    loadMessages();
    
    // Set up realtime subscription for new messages
    if (conversation?.id) {
      const unsubscribe = subscribeToMessages(conversation.id, (newMessage) => {
        setMessages(prev => [...prev, newMessage]);
        
        // If the message is not from the current user, mark as read
        if (profile?.id !== newMessage.sender_id) {
          markConversationAsRead(conversation.id);
        }
      });
      
      return () => unsubscribe();
    }
  }, [conversation?.id, profile?.id]);
  
  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);
  
  const handleSendMessage = async () => {
    if (!conversation || !newMessage.trim() || !profile) return;
    
    setLoading(true);
    const { success } = await sendMessage(conversation.id, newMessage.trim());
    setLoading(false);
    
    if (success) {
      setNewMessage('');
    }
  };
  
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  if (!conversation) {
    return (
      <Card className="h-full flex items-center justify-center bg-muted/10">
        <div className="text-center p-8">
          <h3 className="font-medium mb-2">Select a conversation</h3>
          <p className="text-sm text-muted-foreground">Choose a conversation from the list to view messages.</p>
        </div>
      </Card>
    );
  }
  
  const salonName = conversation.salon?.name || 'Unnamed Salon';
  
  const isCurrentUserSender = (senderId: string) => {
    return profile?.id === senderId;
  };
  
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="py-4 border-b">
        <CardTitle className="text-lg font-medium">{salonName}</CardTitle>
        {conversation.booking_reference && (
          <p className="text-sm text-muted-foreground">Ref: {conversation.booking_reference}</p>
        )}
      </CardHeader>
      <CardContent className="p-0 flex-1 overflow-hidden">
        <ScrollArea ref={scrollAreaRef} className="h-full p-4">
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No messages yet. Send a message to start the conversation.
              </div>
            ) : (
              messages.map((message) => {
                const isOwn = isCurrentUserSender(message.sender_id);
                const messageDate = new Date(message.created_at);
                const formattedTime = format(messageDate, 'h:mm a');
                const initials = profile?.full_name ? profile.full_name.substring(0, 2).toUpperCase() : 'US';
                
                return (
                  <div 
                    key={message.id} 
                    className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isOwn && (
                      <Avatar className="h-8 w-8 mr-2 mt-1">
                        <AvatarFallback>{salonName.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                    )}
                    <div className={`max-w-[75%] flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`rounded-lg px-3 py-2 ${
                          isOwn
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                      </div>
                      <span className="text-xs text-muted-foreground mt-1">{formattedTime}</span>
                    </div>
                    {isOwn && (
                      <Avatar className="h-8 w-8 ml-2 mt-1">
                        <AvatarFallback>{initials}</AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="p-4 border-t">
        <div className="flex w-full items-end gap-2">
          <Textarea
            placeholder="Type your message..."
            className="flex-1 min-h-24 resize-none"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyPress}
          />
          <Button 
            size="icon" 
            className="h-10 w-10" 
            onClick={handleSendMessage} 
            disabled={!newMessage.trim() || loading}
          >
            <Send className="h-5 w-5" />
            <span className="sr-only">Send message</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
