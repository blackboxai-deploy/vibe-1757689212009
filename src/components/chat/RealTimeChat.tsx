'use client';

/**
 * Real-time Chat component using Socket.io
 * Enables communication between senders and travelers
 */

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

// Socket.io client (dynamic import to avoid SSR issues)
let io: any;
let socket: any;

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
  type: 'text' | 'system';
}

interface ChatUser {
  id: string;
  name: string;
  role: 'sender' | 'traveler';
}

interface RealTimeChatProps {
  currentUser: ChatUser;
  matchId: string;
  otherUser?: ChatUser;
  className?: string;
  onConnectionChange?: (connected: boolean) => void;
}

export default function RealTimeChat({
  currentUser,
  matchId,
  otherUser,
  className = '',
  onConnectionChange
}: RealTimeChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<any>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    initializeSocket();
    
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [matchId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (onConnectionChange) {
      onConnectionChange(isConnected);
    }
  }, [isConnected, onConnectionChange]);

  const initializeSocket = async () => {
    try {
      setIsConnecting(true);
      setError(null);

      // Dynamic import to avoid SSR issues
      if (typeof window !== 'undefined') {
        io = (await import('socket.io-client')).default;
        
        // For demo purposes, we'll simulate socket connection
        // In production, this would connect to your Socket.io server
        simulateSocketConnection();
      }
    } catch (err) {
      console.error('Error initializing socket:', err);
      setError('Failed to connect to chat service');
      setIsConnecting(false);
    }
  };

  const simulateSocketConnection = () => {
    // Simulate socket connection for demo
    setTimeout(() => {
      setIsConnected(true);
      setIsConnecting(false);
      
      // Add welcome message
      addSystemMessage('Chat connected. You can now communicate with your courier match.');
      
      // Simulate receiving a message after a delay
      if (otherUser) {
        setTimeout(() => {
          addMessage({
            id: `msg-${Date.now()}`,
            senderId: otherUser.id,
            senderName: otherUser.name,
            content: `Hi! I'm ${otherUser.name}. I can help deliver your package. When would be a good time for pickup?`,
            timestamp: new Date(),
            type: 'text'
          });
        }, 2000);
      }
    }, 1000);
  };

  const addMessage = (message: Message) => {
    setMessages(prev => [...prev, message]);
  };

  const addSystemMessage = (content: string) => {
    const systemMessage: Message = {
      id: `system-${Date.now()}`,
      senderId: 'system',
      senderName: 'System',
      content,
      timestamp: new Date(),
      type: 'system'
    };
    addMessage(systemMessage);
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !isConnected) return;

    const message: Message = {
      id: `msg-${Date.now()}-${currentUser.id}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      content: newMessage.trim(),
      timestamp: new Date(),
      type: 'text'
    };

    // Add message to local state
    addMessage(message);
    
    // In production, emit to socket server
    // socketRef.current?.emit('message', { matchId, message });
    
    // Clear input
    setNewMessage('');
    
    // Stop typing indicator
    setIsTyping(false);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  const handleInputChange = (value: string) => {
    setNewMessage(value);
    
    // Handle typing indicator
    if (!isTyping && value.trim()) {
      setIsTyping(true);
      // In production: socketRef.current?.emit('typing', { matchId, userId: currentUser.id, typing: true });
    }
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      // In production: socketRef.current?.emit('typing', { matchId, userId: currentUser.id, typing: false });
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const retry = () => {
    setError(null);
    initializeSocket();
  };

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg font-medium text-red-600">Chat Error</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert className="border-red-200 bg-red-50">
            <AlertDescription className="text-red-700 mb-3">
              {error}
            </AlertDescription>
            <Button onClick={retry} size="sm" variant="outline">
              Retry Connection
            </Button>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium">
            Chat with {otherUser?.name || 'Courier Match'}
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Badge variant={isConnected ? 'default' : 'secondary'}>
              {isConnecting ? 'Connecting...' : isConnected ? 'Connected' : 'Disconnected'}
            </Badge>
            {otherUser && (
              <Badge variant="outline">
                {otherUser.role === 'traveler' ? 'Courier' : 'Sender'}
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        {/* Messages Area */}
        <ScrollArea className="h-80 px-4">
          <div className="space-y-4 py-4">
            {messages.length === 0 && isConnected && (
              <div className="text-center text-gray-500 py-8">
                <p>No messages yet. Start the conversation!</p>
              </div>
            )}
            
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.type === 'system'
                    ? 'justify-center'
                    : message.senderId === currentUser.id
                    ? 'justify-end'
                    : 'justify-start'
                }`}
              >
                {message.type === 'system' ? (
                  <div className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
                    {message.content}
                  </div>
                ) : (
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.senderId === currentUser.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <div className="font-medium text-sm mb-1">
                      {message.senderId === currentUser.id ? 'You' : message.senderName}
                    </div>
                    <div className="text-sm">{message.content}</div>
                    <div
                      className={`text-xs mt-1 ${
                        message.senderId === currentUser.id
                          ? 'text-blue-100'
                          : 'text-gray-500'
                      }`}
                    >
                      {formatTime(message.timestamp)}
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {typingUser && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg text-sm">
                  <div className="flex items-center space-x-1">
                    <span>{typingUser} is typing</span>
                    <div className="flex space-x-1">
                      <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
        
        {/* Message Input */}
        <div className="border-t p-4">
          <div className="flex space-x-2">
            <Input
              value={newMessage}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={isConnected ? "Type your message..." : "Connecting..."}
              disabled={!isConnected}
              className="flex-1"
            />
            <Button
              onClick={sendMessage}
              disabled={!isConnected || !newMessage.trim()}
              size="sm"
            >
              Send
            </Button>
          </div>
          
          {isTyping && (
            <div className="text-xs text-gray-500 mt-1">
              You are typing...
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
