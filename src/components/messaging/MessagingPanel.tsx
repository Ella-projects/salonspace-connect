
import React, { useState } from 'react';
import ConversationList from './ConversationList';
import MessageChat from './MessageChat';
import { Conversation } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function MessagingPanel() {
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-16rem)]">
      <div className="lg:col-span-1 overflow-auto border rounded-lg">
        <ConversationList 
          onSelectConversation={setSelectedConversation}
          selectedConversationId={selectedConversation?.id}
        />
      </div>
      <div className="lg:col-span-2 h-full">
        <MessageChat conversation={selectedConversation} />
      </div>
    </div>
  );
}

// Loading state component that can be used when conversations are being fetched
export function MessagingPanelSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-16rem)]">
      <div className="lg:col-span-1 overflow-hidden border rounded-lg">
        <Card className="h-full">
          <CardContent className="p-4">
            <Skeleton className="h-8 w-3/4 mb-4" />
            <Skeleton className="h-4 w-1/2 mb-8" />
            <div className="space-y-4">
              {Array(5).fill(0).map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-2 h-full">
        <Card className="h-full flex items-center justify-center">
          <CardContent className="text-center p-8">
            <Skeleton className="h-16 w-16 rounded-full mx-auto mb-4" />
            <Skeleton className="h-6 w-48 mx-auto mb-2" />
            <Skeleton className="h-4 w-64 mx-auto" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
