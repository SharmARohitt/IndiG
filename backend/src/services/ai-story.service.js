import OpenAI from 'openai';
import { logger } from '../utils/logger.js';
import fs from 'fs/promises';
import path from 'path';

class AIStoryService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    
    this.culturalDatasetPath = process.env.CULTURAL_DATASET_PATH || './data/indigenous-cultural-dataset.json';
  }

  /**
   * Generate multilingual cultural story for artwork
   */
  async generateCulturalStory({
    imageUrl,
    tribe,
    region,
    artistName,
    symbols = [],
    language = 'en'
  }) {
    try {
      // Load cultural context
      const culturalContext = await this.loadCulturalContext(tribe, region);
      
      const systemPrompt = `You are an expert cultural anthropologist and storyteller specializing in indigenous Latin American art and traditions. Your role is to create authentic, respectful, and engaging narratives that connect artwork to its cultural heritage.

Cultural Context:
- Tribe: ${tribe}
- Region: ${region}
- Cultural Background: ${culturalContext}

Guidelines:
1. Honor the cultural significance and sacred meanings
2. Use poetic yet accessible language
3. Connect visual elements to traditional symbolism
4. Emphasize the artist's cultural lineage
5. Be respectful and avoid appropriation
6. Include historical and contemporary context`;

      const userPrompt = `Create a compelling cultural story for this indigenous artwork:

Artist: ${artistName}
Tribe: ${tribe}
Region: ${region}
Symbolic Elements: ${symbols.join(', ')}
Image URL: ${imageUrl}

Generate a story that includes:
1. The cultural significance of the artwork
2. Traditional symbols and their meanings
3. Connection to ancestral practices
4. The artist's role in preserving heritage
5. How this art bridges past and present

Language: ${language === 'es' ? 'Spanish' : 'English'}
Length: 250-350 words
Tone: Respectful, educational, and emotionally engaging`;

      const completion = await this.openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.8,
        max_tokens: 800
      });

      const story = completion.choices[0].message.content;

      // Generate additional language versions if needed
      const translations = {};
      if (language === 'en') {
        translations.es = await this.translateStory(story, 'es');
      } else {
        translations.en = await this.translateStory(story, 'en');
      }

      logger.info(`Generated cultural story for tribe: ${tribe}`);

      return {
        primary: story,
        language,
        translations,
        metadata: {
          tribe,
          region,
          symbols,
          generatedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      logger.error(`AI story generation error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Translate story to target language
   */
  async translateStory(story, targetLanguage) {
    try {
      const languageMap = {
        'es': 'Spanish',
        'en': 'English',
        'pt': 'Portuguese',
        'qu': 'Quechua',
        'gn': 'Guarani'
      };

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: `You are a professional translator specializing in indigenous cultural content. Translate the following text to ${languageMap[targetLanguage]} while preserving cultural nuances and emotional tone.`
          },
          {
            role: 'user',
            content: story
          }
        ],
        temperature: 0.3,
        max_tokens: 800
      });

      return completion.choices[0].message.content;
    } catch (error) {
      logger.error(`Translation error: ${error.message}`);
      return null;
    }
  }

  /**
   * Load cultural context from dataset
   */
  async loadCulturalContext(tribe, region) {
    try {
      const datasetPath = path.resolve(this.culturalDatasetPath);
      const datasetContent = await fs.readFile(datasetPath, 'utf-8');
      const dataset = JSON.parse(datasetContent);

      const tribeData = dataset.tribes?.find(t => 
        t.name.toLowerCase() === tribe.toLowerCase()
      );

      const regionData = dataset.regions?.find(r => 
        r.name.toLowerCase() === region.toLowerCase()
      );

      return {
        tribe: tribeData || { name: tribe, description: 'Indigenous community' },
        region: regionData || { name: region, description: 'Latin American region' }
      };
    } catch (error) {
      logger.warn(`Cultural dataset not found, using default context: ${error.message}`);
      return {
        tribe: { name: tribe, description: 'Indigenous community with rich cultural heritage' },
        region: { name: region, description: 'Region with deep indigenous roots' }
      };
    }
  }

  /**
   * Generate artwork description from image analysis
   */
  async analyzeArtworkImage(imageUrl) {
    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-vision-preview',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Analyze this indigenous artwork and identify: 1) Visual elements and patterns, 2) Color symbolism, 3) Potential cultural symbols, 4) Artistic techniques. Be specific and respectful.'
              },
              {
                type: 'image_url',
                image_url: { url: imageUrl }
              }
            ]
          }
        ],
        max_tokens: 500
      });

      return completion.choices[0].message.content;
    } catch (error) {
      logger.error(`Image analysis error: ${error.message}`);
      return null;
    }
  }

  /**
   * Generate symbolic tags from artwork
   */
  async extractSymbolicTags(description) {
    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'Extract 5-10 symbolic tags from the artwork description. Focus on cultural symbols, natural elements, and traditional motifs. Return as comma-separated values.'
          },
          {
            role: 'user',
            content: description
          }
        ],
        temperature: 0.5,
        max_tokens: 100
      });

      const tags = completion.choices[0].message.content
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      return tags;
    } catch (error) {
      logger.error(`Tag extraction error: ${error.message}`);
      return [];
    }
  }

  /**
   * Generate complete artwork metadata with AI enhancement
   */
  async generateArtworkMetadata({
    imageUrl,
    tribe,
    region,
    artistName,
    title,
    userDescription
  }) {
    try {
      // Analyze image
      const imageAnalysis = await this.analyzeArtworkImage(imageUrl);
      
      // Extract symbolic tags
      const symbols = await this.extractSymbolicTags(imageAnalysis || userDescription);
      
      // Generate cultural story
      const storyData = await this.generateCulturalStory({
        imageUrl,
        tribe,
        region,
        artistName,
        symbols,
        language: 'en'
      });

      return {
        title,
        description: userDescription,
        imageAnalysis,
        symbols,
        culturalStory: storyData,
        tribe,
        region,
        artist: artistName,
        generatedAt: new Date().toISOString()
      };
    } catch (error) {
      logger.error(`Metadata generation error: ${error.message}`);
      throw error;
    }
  }
}

export default new AIStoryService();
