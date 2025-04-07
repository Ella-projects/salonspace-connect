
import React, { useState } from 'react';
import ConversationList from './ConversationList';
import MessageChat from './MessageChat';
import { Conversation } from '@/lib/supabase';

export default function MessagingPanel() {
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-20rem)]">
      <div className="lg:col-span-1 overflow-auto border rounded-lg">
        <ConversationList 
          onSelectConversation={setSelectedConversation}
          selectedConversationId={selectedConversation?.id}
        />
      </div>
      <div className="lg:col-span-2 h-full border rounded-lg">
        <MessageChat conversation={selectedConversation} />
      </div>
    </div>
  );
}
