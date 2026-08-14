import React, { useState } from 'react';
import { HeroSection } from '@/components/HeroSection';
import { StoryForm } from '@/components/StoryForm';
import { StoryDisplay } from '@/components/StoryDisplay';
import { ChatInterface } from '@/components/ChatInterface';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { geminiService, GeneratedStory, StoryStructure } from '@/lib/gemini';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const [currentView, setCurrentView] = useState<'hero' | 'form' | 'story' | 'chat'>('hero');
  const [currentStory, setCurrentStory] = useState<GeneratedStory | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastFormData, setLastFormData] = useState<{
    genre: string;
    characters: string;
    structure: StoryStructure;
  } | null>(null);
  const { toast } = useToast();

  const handleGenerateStory = async (formData: {
    genre: string;
    characters: string;
    structure: StoryStructure;
  }) => {
    setIsGenerating(true);
    setLastFormData(formData);
    
    try {
      const story = await geminiService.generateStory({
        genre: formData.genre,
        characters: formData.characters,
        structure: formData.structure
      });
      
      setCurrentStory(story);
      setCurrentView('story');
      toast({
        title: "Story generated!",
        description: "Your epic sequel is ready to read",
      });
    } catch (error) {
      console.error('Story generation error:', error);
      toast({
        title: "Generation failed",
        description: "Failed to generate story. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = async () => {
    if (!lastFormData) return;
    await handleGenerateStory(lastFormData);
  };

  const handleEdit = () => {
    setCurrentView('form');
  };

  const handleStoryFromChat = (story: GeneratedStory) => {
    setCurrentStory(story);
    setCurrentView('story');
  };

  const scrollToForm = () => {
    setCurrentView('form');
  };

  const scrollToChat = () => {
    setCurrentView('chat');
  };

  return (
    <div className="min-h-screen bg-background">
      <LoadingOverlay isVisible={isGenerating} />
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-sm border-b border-border/50">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div 
              className="text-xl font-heading font-bold text-foreground cursor-pointer hover:text-story-gold transition-smooth"
              onClick={() => setCurrentView('hero')}
            >
              Epic Sequels
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={scrollToForm}
                className="text-muted-foreground hover:text-foreground transition-smooth"
              >
                Generator
              </button>
              <button
                onClick={scrollToChat}
                className="text-muted-foreground hover:text-foreground transition-smooth"
              >
                Chat Assistant
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="pt-20">
        {currentView === 'hero' && (
          <div>
            <HeroSection />
            <div className="py-16">
              <div className="text-center mb-8">
                <button
                  onClick={scrollToForm}
                  className="bg-gradient-button hover:bg-gradient-button/90 text-primary-foreground px-8 py-4 rounded-lg font-medium shadow-button transition-smooth"
                >
                  Start Creating Stories
                </button>
              </div>
              <StoryForm onGenerate={handleGenerateStory} isGenerating={isGenerating} />
            </div>
          </div>
        )}
        
        {currentView === 'form' && (
          <div className="py-8">
            <StoryForm onGenerate={handleGenerateStory} isGenerating={isGenerating} />
          </div>
        )}
        
        {currentView === 'story' && currentStory && (
          <div className="py-8">
            <StoryDisplay 
              story={currentStory}
              onRegenerate={handleRegenerate}
              onEdit={handleEdit}
              isRegenerating={isGenerating}
            />
          </div>
        )}
        
        {currentView === 'chat' && (
          <div className="py-8">
            <ChatInterface 
              onStoryGenerated={handleStoryFromChat}
              currentFormData={lastFormData || {
                genre: 'Epic Adventure',
                characters: '',
                structure: {
                  numChapters: 1,
                  passagesPerChapter: 1,
                  wordsPerPassage: 500,
                  totalWordCount: 500
                }
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
