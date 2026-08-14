import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { MessageCircle, Send, Paperclip, Bot, User, X } from 'lucide-react';
import { StoryStructure, ChatResponse, geminiService } from '@/lib/gemini';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatInterfaceProps {
  onStoryGenerated: (story: any) => void;
  currentFormData: {
    genre: string;
    characters: string;
    structure: StoryStructure;
  };
}

export function ChatInterface({ onStoryGenerated, currentFormData }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'assistant',
      content: `Hi! I can help you with stories. You can:

• Upload a story file and ask me to generate a sequel
• Ask me to create a new story with your chosen parameters  
• Upload a story and ask me to continue or expand it

What would you like to do?`,
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    content: string;
    type: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileType = file.name.split('.').pop()?.toLowerCase();
    
    if (fileType === 'txt' || file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedFile({
          name: file.name,
          content: reader.result as string,
          type: 'text'
        });
        toast({
          title: "File uploaded",
          description: "Text file has been uploaded successfully",
        });
      };
      reader.readAsText(file);
    } else {
      toast({
        title: "Unsupported file type",
        description: "Please upload a TXT file. PDF and DOCX support coming soon!",
        variant: "destructive",
      });
    }
  };

  const handleSend = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsSending(true);

    try {
      const response: ChatResponse = await geminiService.chatStory({
        userMessage: inputMessage,
        genre: currentFormData.genre || 'Epic Adventure',
        characters: currentFormData.characters || '',
        structure: currentFormData.structure || {
          numChapters: 1,
          passagesPerChapter: 1,
          wordsPerPassage: 500,
          totalWordCount: 500
        },
        uploadedContent: uploadedFile?.content
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: response.response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (response.story) {
        onStoryGenerated(response.story);
        toast({
          title: "Story generated!",
          description: "Check out your new story below",
        });
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      toast({
        title: "Error",
        description: "Failed to process your request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const removeUploadedFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card className="bg-gradient-card border-border/50 shadow-card">
        <CardHeader className="text-center">
          <div className="mx-auto p-3 bg-gradient-accent rounded-full w-fit glow-effect">
            <MessageCircle className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-2xl font-heading text-foreground">
            AI Story Assistant
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Upload stories, generate sequels, or create new content
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Chat Messages */}
          <div className="h-96 overflow-y-auto space-y-4 p-4 bg-background/50 rounded-lg border border-border/50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div className={`p-2 rounded-full ${
                  message.type === 'user' 
                    ? 'bg-story-gold/20' 
                    : 'bg-story-accent/20'
                }`}>
                  {message.type === 'user' ? (
                    <User className="h-4 w-4 text-story-gold" />
                  ) : (
                    <Bot className="h-4 w-4 text-story-accent" />
                  )}
                </div>
                <div className={`flex-1 max-w-[80%] ${
                  message.type === 'user' ? 'text-right' : 'text-left'
                }`}>
                  <div className={`inline-block p-3 rounded-lg ${
                    message.type === 'user'
                      ? 'bg-story-gold/20 text-foreground ml-auto'
                      : 'bg-card text-card-foreground'
                  }`}>
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">
                      {message.content}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt"
              onChange={handleFileUpload}
              className="hidden"
            />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="border-border hover:bg-accent"
              >
                <Paperclip className="h-4 w-4 mr-2" />
                Attach File
              </Button>
              {uploadedFile && (
                <div className="flex items-center gap-2 px-3 py-1 bg-story-accent/20 text-story-accent rounded-full text-sm">
                  <span>{uploadedFile.name}</span>
                  <button
                    onClick={removeUploadedFile}
                    className="hover:bg-story-accent/30 rounded-full p-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Chat Input */}
          <div className="flex gap-2">
            <Textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type your request... (e.g., 'Generate a sequel to this story', 'Create a new fantasy adventure')"
              className="flex-1 bg-background border-border resize-none"
              rows={3}
            />
            <Button
              onClick={handleSend}
              disabled={isSending || !inputMessage.trim()}
              className="bg-gradient-button hover:bg-gradient-button/90 text-primary-foreground self-end"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}