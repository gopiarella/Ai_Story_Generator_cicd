const GEMINI_API_KEY = "AIzaSyCDGBx7oWGfa5-rV2VrNZhnlOCq7hQYSm0";
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

export interface StoryStructure {
  numChapters: number;
  passagesPerChapter: number;
  wordsPerPassage: number;
  totalWordCount: number;
}

export interface StoryRequest {
  storyPart1?: string;
  genre: string;
  characters: string;
  structure: StoryStructure;
  userMessage?: string;
  uploadedContent?: string;
}

export interface GeneratedStory {
  title: string;
  content: string;
  wordCount: number;
  genre: string;
  characters: string;
  structure: StoryStructure;
}

export interface ChatResponse {
  response: string;
  story?: GeneratedStory;
}

class GeminiService {
  private async callGeminiAPI(prompt: string): Promise<string> {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.8,
          topP: 0.9,
          maxOutputTokens: 4000,
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      throw new Error('Invalid response from Gemini API');
    }

    return data.candidates[0].content.parts[0].text;
  }

  async generateStory(request: StoryRequest): Promise<GeneratedStory> {
    const { genre, characters, structure, storyPart1 } = request;
    
    const prompt = `You are a cinematic story sequel generator.

${storyPart1 ? `Here is the original story (Part 1): ${storyPart1}` : 'Create a new story with the following parameters:'}

Genre: ${genre}
Main characters: ${characters}

Story Structure Requirements:
- Number of chapters: ${structure.numChapters}
- Passages per chapter: ${structure.passagesPerChapter}
- Words per passage: approximately ${structure.wordsPerPassage}
- Total word count: approximately ${structure.totalWordCount} words

Instructions:
- ${storyPart1 ? 'Write a direct sequel following the exact structure above.' : 'Create an original story following the exact structure above.'}
- Each chapter should be clearly marked (Chapter 1, Chapter 2, etc.).
- Each passage within a chapter should flow naturally into the next.
- Use Indian names and cultural elements where possible.
- Give a strong, cinematic title using Indian themes or names.
- Show characters in action, reflecting cinematic roles (hero, villain, mentor, sidekick, etc.)
- Make it engaging and complete within the word limit.
- Format the story with clear chapter breaks and passage divisions.

Output format:
Title: [Auto-generated title]
Story: [Generated story with proper chapter and passage structure]`;

    const generatedText = await this.callGeminiAPI(prompt);
    
    // Parse title and story from response
    const lines = generatedText.trim().split('\n');
    let title = "Epic Story";
    let storyContent = generatedText;
    
    // Try to extract title
    for (const line of lines) {
      if (line.startsWith('Title:')) {
        title = line.replace('Title:', '').trim();
        // Remove title line from story content
        storyContent = lines.filter(l => !l.startsWith('Title:')).join('\n');
        break;
      }
    }
    
    // Clean up story content
    if (storyContent.startsWith('Story:')) {
      storyContent = storyContent.replace('Story:', '').trim();
    }
    
    return {
      title,
      content: storyContent.trim(),
      wordCount: structure.totalWordCount,
      genre,
      characters,
      structure
    };
  }

  async chatStory(request: StoryRequest & { userMessage: string }): Promise<ChatResponse> {
    const { userMessage, genre, characters, structure, uploadedContent } = request;
    
    // Calculate total word count
    const totalWordCount = structure.numChapters * structure.passagesPerChapter * structure.wordsPerPassage;
    
    // Determine if user wants a story generated
    const storyKeywords = ['generate', 'create', 'write', 'sequel', 'continue', 'story', 'chapter'];
    const shouldGenerateStory = storyKeywords.some(keyword => 
      userMessage.toLowerCase().includes(keyword)
    );
    
    if (shouldGenerateStory) {
      // Build context for story generation
      let context = `User request: ${userMessage}\n`;
      if (uploadedContent) {
        context += `Uploaded file content: ${uploadedContent}\n`;
      }
      
      const prompt = `You are a creative AI story assistant. 

${context}

Genre: ${genre}
Characters: ${characters}
Structure: ${structure.numChapters} chapters, ${structure.passagesPerChapter} passages per chapter, ${structure.wordsPerPassage} words per passage
Total target length: ${totalWordCount} words

Based on the user's request, create an appropriate story. If they uploaded content, use it as context or source material.

Instructions:
- Respond to the user's specific request (sequel, continuation, new story, etc.)
- Use Indian names and cultural elements where possible
- Give a strong, cinematic title using Indian themes or names
- Make it engaging and complete within the word limit
- Show characters in action, reflecting cinematic roles

Output format:
Response: [Brief response to user acknowledging their request]
Title: [Auto-generated title]
Story: [Generated story content]`;

      const generatedText = await this.callGeminiAPI(prompt);
      
      // Parse response, title and story
      const lines = generatedText.trim().split('\n');
      let responseText = "I've generated your story!";
      let title = "Epic Story";
      let storyContent = generatedText;
      
      // Try to extract components
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.startsWith('Response:')) {
          responseText = line.replace('Response:', '').trim();
        } else if (line.startsWith('Title:')) {
          title = line.replace('Title:', '').trim();
          // Remove title line from story content
          storyContent = lines.slice(i + 1).filter(l => !l.startsWith('Story:')).join('\n');
          break;
        }
      }
      
      // Clean up story content
      if (storyContent.startsWith('Story:')) {
        storyContent = storyContent.replace('Story:', '').trim();
      }
      
      return {
        response: responseText,
        story: {
          title,
          content: storyContent.trim(),
          wordCount: totalWordCount,
          genre,
          characters,
          structure
        }
      };
    } else {
      // Just respond conversationally without generating a story
      const prompt = `You are a helpful AI story assistant. The user said: "${userMessage}"

Respond helpfully and conversationally. If they're asking about stories, file uploads, or writing, provide guidance.
Keep your response concise and friendly.`;

      const response = await this.callGeminiAPI(prompt);
      
      return {
        response
      };
    }
  }
}

export const geminiService = new GeminiService();