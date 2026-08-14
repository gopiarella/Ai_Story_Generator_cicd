import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles } from 'lucide-react';

interface LoadingOverlayProps {
  isVisible: boolean;
}

export function LoadingOverlay({ isVisible }: LoadingOverlayProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <Card className="bg-gradient-card border-border/50 shadow-glow">
        <CardContent className="p-8 text-center space-y-6">
          <div className="relative">
            <div className="mx-auto p-4 bg-gradient-button rounded-full w-fit animate-pulse">
              <Sparkles className="h-8 w-8 text-primary-foreground" />
            </div>
            <div className="absolute inset-0 animate-ping">
              <div className="mx-auto p-4 bg-gradient-button rounded-full w-fit opacity-30">
                <Sparkles className="h-8 w-8 text-primary-foreground" />
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-foreground">
              Crafting Your Epic Sequel...
            </h3>
            <p className="text-muted-foreground">
              Please wait while AI generates your story
            </p>
          </div>
          
          <div className="flex items-center justify-center space-x-1">
            <div className="w-2 h-2 bg-story-gold rounded-full animate-bounce" />
            <div className="w-2 h-2 bg-story-gold rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
            <div className="w-2 h-2 bg-story-gold rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}