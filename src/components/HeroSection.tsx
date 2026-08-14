import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { BookOpen, Users, Target } from 'lucide-react';

export function HeroSection() {
  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-story-dark/20 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-story-gold/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-story-accent/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-story-purple/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
        {/* Hero Content */}
        <div className="space-y-8 mb-16">
          <h1 className="text-5xl md:text-7xl font-heading font-bold text-foreground glow-effect">
            Craft Epic{' '}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Sequels
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Transform your stories into cinematic sequels with AI-powered creativity. 
            Perfect for writers, creators, and storytelling enthusiasts.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <Card className="bg-gradient-card border-border/50 shadow-card hover:shadow-glow transition-smooth group">
            <CardContent className="p-8 text-center space-y-4">
              <div className="mx-auto p-4 bg-gradient-button rounded-full w-fit glow-effect group-hover:scale-110 transition-smooth">
                <BookOpen className="h-8 w-8 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground">Smart Continuation</h3>
              <p className="text-muted-foreground leading-relaxed">
                AI analyzes your story's tone, characters, and plot to create seamless sequels
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-border/50 shadow-card hover:shadow-glow transition-smooth group">
            <CardContent className="p-8 text-center space-y-4">
              <div className="mx-auto p-4 bg-gradient-accent rounded-full w-fit glow-effect group-hover:scale-110 transition-smooth">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-foreground">Character Consistency</h3>
              <p className="text-muted-foreground leading-relaxed">
                Maintains character roles and relationships for authentic storytelling
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card border-border/50 shadow-card hover:shadow-glow transition-smooth group">
            <CardContent className="p-8 text-center space-y-4">
              <div className="mx-auto p-4 bg-story-orange/20 rounded-full w-fit glow-effect group-hover:scale-110 transition-smooth">
                <Target className="h-8 w-8 text-story-orange" />
              </div>
              <h3 className="text-xl font-semibold text-foreground">Custom Length</h3>
              <p className="text-muted-foreground leading-relaxed">
                Generate sequels from flash fiction to novella chapters
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}