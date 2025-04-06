
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { startConversationAndNavigate } from '@/lib/supabase/messaging';

interface StartConversationButtonProps {
  salonId: string;
  salonOwnerId: string;
  salonName: string;
  bookingReference?: string;
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'destructive';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
}

export default function StartConversationButton({
  salonId,
  salonOwnerId,
  salonName,
  bookingReference,
  variant = 'default',
  size = 'default',
  className = ''
}: StartConversationButtonProps) {
  const navigate = useNavigate();
  const { session, profile } = useAuth();
  const { toast } = useToast();
  
  const handleStartConversation = async () => {
    if (!session) {
      toast({
        title: "Authentication required",
        description: "Please log in or sign up to start a conversation",
        variant: "destructive",
      });
      navigate('/auth/login');
      return;
    }
    
    if (profile?.role !== 'hairdresser') {
      toast({
        title: "Feature not available",
        description: "Only hairdressers can start conversations with salon owners",
        variant: "destructive",
      });
      return;
    }
    
    // Generate a reference if none provided
    const reference = bookingReference || `Inquiry-${salonName}-${new Date().toISOString().split('T')[0]}`;
    
    toast({
      title: "Starting conversation",
      description: "Please wait while we set up your conversation"
    });
    
    try {
      await startConversationAndNavigate(salonId, salonOwnerId, reference, navigate);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to start conversation. Please try again.",
        variant: "destructive"
      });
    }
  };
  
  return (
    <Button 
      variant={variant} 
      size={size}
      className={className}
      onClick={handleStartConversation}
    >
      <MessageCircle className="mr-2 h-4 w-4" />
      Message Salon Owner
    </Button>
  );
}
