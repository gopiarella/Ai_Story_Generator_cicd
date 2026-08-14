import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, Volume2, VolumeX, ThumbsUp, ThumbsDown, RefreshCw, Edit3, Download, FileText, FileImage, Star } from 'lucide-react';
import { GeneratedStory } from '@/lib/gemini';
import { useToast } from '@/hooks/use-toast';

interface StoryDisplayProps {
  story: GeneratedStory;
  onRegenerate: () => void;
  onEdit: () => void;
  isRegenerating: boolean;
}

export function StoryDisplay({ story, onRegenerate, onEdit, isRegenerating }: StoryDisplayProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showDownloads, setShowDownloads] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const { toast } = useToast();

  const handleLike = () => {
    setIsLiked(true);
    setShowDownloads(true);
    toast({
      title: "Great!",
      description: "Your story is ready for download",
    });
  };

  const handleDislike = () => {
    setIsLiked(false);
    setShowActions(true);
    toast({
      title: "Let's improve it!",
      description: "Choose to regenerate or edit parameters",
    });
  };

  const handleFavorite = () => {
    setIsFavorite(!isFavorite);
    toast({
      title: isFavorite ? "Removed from favorites" : "Added to favorites",
      description: isFavorite ? "Story removed from your collection" : "Story saved to your collection",
    });
  };

  const handleVoice = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      toast({
        title: "Narration stopped",
        description: "Audio playback has been stopped",
      });
    } else {
      const utterance = new SpeechSynthesisUtterance(`${story.title}. ${story.content}`);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      utterance.onstart = () => {
        setIsSpeaking(true);
        toast({
          title: "Starting narration",
          description: "Your story is being read aloud",
        });
      };
      
      utterance.onend = () => {
        setIsSpeaking(false);
        toast({
          title: "Narration completed",
          description: "The story has finished playing",
        });
      };
      
      utterance.onerror = () => {
        setIsSpeaking(false);
        toast({
          title: "Narration failed",
          description: "There was an error with audio playback",
          variant: "destructive",
        });
      };
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const downloadStory = (format: 'txt' | 'docx' | 'pdf') => {
    let content = `${story.title}\n\n${story.content}`;
    let mimeType = 'text/plain';
    let filename = `${story.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${format}`;
    
    if (format === 'txt') {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Download started",
        description: `Downloading ${format.toUpperCase()} file`,
      });
    } else {
      toast({
        title: "Feature coming soon",
        description: `${format.toUpperCase()} download will be available soon`,
      });
    }
  };

  const readTime = Math.ceil(story.wordCount / 200);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Story Header */}
      <Card className="bg-gradient-card border-border/50 shadow-card">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-3">
              <CardTitle className="text-3xl font-heading text-foreground glow-effect">
                {story.title}
              </CardTitle>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <FileText className="h-4 w-4" />
                  {story.wordCount} words
                </span>
                <span>•</span>
                <span>{readTime} min read</span>
                <span>•</span>
                <Badge variant="secondary" className="bg-story-gold/20 text-story-gold border-story-gold/30">
                  {story.genre}
                </Badge>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleFavorite}
                className={`border-border ${isFavorite ? 'bg-story-gold/20 text-story-gold border-story-gold/50' : 'hover:bg-accent'}`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleVoice}
                className={`border-border ${isSpeaking ? 'bg-story-accent/20 text-story-accent border-story-accent/50' : 'hover:bg-accent'}`}
              >
                {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Story Content */}
      <Card className="bg-gradient-card border-border/50 shadow-card">
        <CardContent className="p-8">
          <div className="prose prose-invert max-w-none">
            <div className="text-foreground leading-relaxed whitespace-pre-wrap font-body text-lg">
              {story.content}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Character Info */}
      <Card className="bg-gradient-card border-border/50 shadow-card">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <Star className="h-5 w-5 text-story-gold" />
            Featured Characters
          </h3>
          <p className="text-muted-foreground leading-relaxed">
            {story.characters}
          </p>
        </CardContent>
      </Card>

      {/* Like/Dislike Question */}
      {!isLiked && !showActions && (
        <Card className="bg-gradient-card border-border/50 shadow-card">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold text-foreground mb-4">
              How do you like this story?
            </h3>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={handleLike}
                className="bg-story-accent hover:bg-story-accent/90 text-white"
              >
                <ThumbsUp className="h-4 w-4 mr-2" />
                I like it!
              </Button>
              <Button
                onClick={handleDislike}
                variant="outline"
                className="border-border hover:bg-accent"
              >
                <ThumbsDown className="h-4 w-4 mr-2" />
                Regenerate
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Download Options */}
      {showDownloads && (
        <Card className="bg-gradient-card border-border/50 shadow-card">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold text-foreground mb-4">
              Download your story
            </h3>
            <div className="flex flex-wrap gap-3 justify-center">
              <Button
                onClick={() => downloadStory('txt')}
                className="bg-gradient-button hover:bg-gradient-button/90 text-primary-foreground"
              >
                <FileText className="h-4 w-4 mr-2" />
                TXT
              </Button>
              <Button
                onClick={() => downloadStory('docx')}
                className="bg-gradient-button hover:bg-gradient-button/90 text-primary-foreground"
              >
                <Download className="h-4 w-4 mr-2" />
                DOCX
              </Button>
              <Button
                onClick={() => downloadStory('pdf')}
                className="bg-gradient-button hover:bg-gradient-button/90 text-primary-foreground"
              >
                <FileImage className="h-4 w-4 mr-2" />
                PDF
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      {showActions && (
        <Card className="bg-gradient-card border-border/50 shadow-card">
          <CardContent className="p-6 text-center">
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={onRegenerate}
                disabled={isRegenerating}
                className="bg-story-orange hover:bg-story-orange/90 text-white"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isRegenerating ? 'animate-spin' : ''}`} />
                {isRegenerating ? 'Regenerating...' : 'Regenerate Story'}
              </Button>
              <Button
                onClick={onEdit}
                variant="outline"
                className="border-border hover:bg-accent"
              >
                <Edit3 className="h-4 w-4 mr-2" />
                Edit Parameters
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}