import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BookOpen, Users, Hash, Sparkles } from 'lucide-react';
import { StoryStructure } from '@/lib/gemini';

interface StoryFormProps {
  onGenerate: (formData: {
    genre: string;
    characters: string;
    structure: StoryStructure;
  }) => void;
  isGenerating: boolean;
}

export function StoryForm({ onGenerate, isGenerating }: StoryFormProps) {
  const [genre, setGenre] = useState('');
  const [characters, setCharacters] = useState('');
  const [numChapters, setNumChapters] = useState('');
  const [passagesPerChapter, setPassagesPerChapter] = useState('');
  const [wordsPerPassage, setWordsPerPassage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!genre || !characters || !numChapters || !passagesPerChapter || !wordsPerPassage) {
      return;
    }

    const structure: StoryStructure = {
      numChapters: parseInt(numChapters),
      passagesPerChapter: parseInt(passagesPerChapter),
      wordsPerPassage: parseInt(wordsPerPassage),
      totalWordCount: parseInt(numChapters) * parseInt(passagesPerChapter) * parseInt(wordsPerPassage)
    };

    onGenerate({ genre, characters, structure });
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card className="bg-gradient-card border-border/50 shadow-card">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto p-3 bg-gradient-button rounded-full w-fit glow-effect">
            <BookOpen className="h-6 w-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-heading text-foreground">
            Story Sequel Generator
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Transform your story into an epic sequel with AI-powered creativity
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Story Length Structure */}
            <div className="space-y-4">
              <Label className="text-base font-medium flex items-center gap-2 text-foreground">
                <Hash className="h-4 w-4 text-story-gold" />
                Story Length
              </Label>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Number of Chapters</Label>
                  <Select value={numChapters} onValueChange={setNumChapters} required>
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue placeholder="Select chapters" />
                    </SelectTrigger>
                    <SelectContent>
                      {[...Array(10)].map((_, i) => (
                        <SelectItem key={i + 1} value={String(i + 1)}>
                          {i + 1} Chapter{i > 0 ? 's' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Passages per Chapter</Label>
                  <Select value={passagesPerChapter} onValueChange={setPassagesPerChapter} required>
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue placeholder="Select passages" />
                    </SelectTrigger>
                    <SelectContent>
                      {[...Array(10)].map((_, i) => (
                        <SelectItem key={i + 1} value={String(i + 1)}>
                          {i + 1} Passage{i > 0 ? 's' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Words per Passage</Label>
                  <Select value={wordsPerPassage} onValueChange={setWordsPerPassage} required>
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue placeholder="Select word count" />
                    </SelectTrigger>
                    <SelectContent>
                      {[50, 100, 150, 200, 250, 300, 400, 500, 750, 1000].map((count) => (
                        <SelectItem key={count} value={String(count)}>
                          {count} words
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Genre */}
            <div className="space-y-2">
              <Label className="text-base font-medium flex items-center gap-2 text-foreground">
                <BookOpen className="h-4 w-4 text-story-gold" />
                Genre & Tone
              </Label>
              <Select value={genre} onValueChange={setGenre} required>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue placeholder="Select genre and tone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mythological Sci-Fi">Mythological Sci-Fi</SelectItem>
                  <SelectItem value="Dystopian Fantasy">Dystopian Fantasy</SelectItem>
                  <SelectItem value="Epic Adventure">Epic Adventure</SelectItem>
                  <SelectItem value="Space Opera">Space Opera</SelectItem>
                  <SelectItem value="Urban Fantasy">Urban Fantasy</SelectItem>
                  <SelectItem value="Historical Fiction">Historical Fiction</SelectItem>
                  <SelectItem value="Mystery Thriller">Mystery Thriller</SelectItem>
                  <SelectItem value="Romance">Romance</SelectItem>
                  <SelectItem value="Horror">Horror</SelectItem>
                  <SelectItem value="Comedy">Comedy</SelectItem>
                  <SelectItem value="Drama">Drama</SelectItem>
                  <SelectItem value="Custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Characters */}
            <div className="space-y-2">
              <Label className="text-base font-medium flex items-center gap-2 text-foreground">
                <Users className="h-4 w-4 text-story-gold" />
                Main Characters
              </Label>
              <Input
                value={characters}
                onChange={(e) => setCharacters(e.target.value)}
                placeholder="e.g., Kalki (hero), Ahalya (tech-priestess), Parashurama (mentor)..."
                className="bg-background border-border"
                required
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isGenerating || !genre || !characters || !numChapters || !passagesPerChapter || !wordsPerPassage}
              className="w-full bg-gradient-button hover:bg-gradient-button/90 text-primary-foreground font-medium py-3 shadow-button transition-smooth"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              {isGenerating ? 'Crafting Your Epic...' : 'Generate Epic Sequel'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}