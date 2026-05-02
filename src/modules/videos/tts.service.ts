import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

export type TtsProvider = 'openai' | 'elevenlabs';

export interface TtsOptions {
  text: string;
  provider?: TtsProvider;
  voiceId?: string;
  speed?: number;
}

@Injectable()
export class TtsService {
  private readonly logger = new Logger(TtsService.name);
  private openaiApiKey: string;
  private elevenlabsApiKey: string;
  private outputDir = '/tmp/sportsclip/tts';

  constructor(private configService: ConfigService) {
    this.openaiApiKey = this.configService.get('OPENAI_API_KEY') || process.env.OPENAI_API_KEY || '';
    this.elevenlabsApiKey = this.configService.get('ELEVENLABS_API_KEY') || process.env.ELEVENLABS_API_KEY || '';
    if (!fs.existsSync(this.outputDir)) fs.mkdirSync(this.outputDir, { recursive: true });
  }

  async synthesize(options: TtsOptions): Promise<string> {
    const { text, provider = 'openai', voiceId, speed = 1.0 } = options;

    if (provider === 'elevenlabs') {
      return this.synthesizeElevenLabs(text, voiceId);
    }
    return this.synthesizeOpenAI(text, voiceId, speed);
  }

  private async synthesizeOpenAI(text: string, voiceId?: string, speed = 1.0): Promise<string> {
    if (!this.openaiApiKey) {
      this.logger.warn('OpenAI API key not configured — generating placeholder audio');
      return this.generatePlaceholderAudio(text, 'openai');
    }

    const model = 'tts-1';
    const voice = voiceId || 'alloy';
    const outputFile = path.join(this.outputDir, `tts_${Date.now()}.mp3`);

    try {
      const response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ model, input: text, voice, speed }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI TTS error: ${response.statusText}`);
      }

      const buffer = await response.arrayBuffer();
      fs.writeFileSync(outputFile, Buffer.from(buffer));
      this.logger.log(`OpenAI TTS saved to: ${outputFile}`);
      return outputFile;
    } catch (error) {
      this.logger.error(`OpenAI TTS failed: ${error}`);
      return this.generatePlaceholderAudio(text, 'openai');
    }
  }

  private async synthesizeElevenLabs(text: string, voiceId?: string): Promise<string> {
    if (!this.elevenlabsApiKey) {
      this.logger.warn('ElevenLabs API key not configured — generating placeholder audio');
      return this.generatePlaceholderAudio(text, 'elevenlabs');
    }

    const voice = voiceId || '21m00Tcm4TlvDq8ikWAM'; // Default Rachel voice
    const outputFile = path.join(this.outputDir, `tts_${Date.now()}.mp3`);

    try {
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.elevenlabsApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, voice_settings: { stability: 0.5, similarity_boost: 0.75 } }),
      });

      if (!response.ok) {
        throw new Error(`ElevenLabs TTS error: ${response.statusText}`);
      }

      const buffer = await response.arrayBuffer();
      fs.writeFileSync(outputFile, Buffer.from(buffer));
      this.logger.log(`ElevenLabs TTS saved to: ${outputFile}`);
      return outputFile;
    } catch (error) {
      this.logger.error(`ElevenLabs TTS failed: ${error}`);
      return this.generatePlaceholderAudio(text, 'elevenlabs');
    }
  }

  private generatePlaceholderAudio(text: string, provider: string): string {
    // Generate a silent placeholder file when no API key is available
    const outputFile = path.join(this.outputDir, `placeholder_${Date.now()}.mp3`);
    // Write minimal silent MP3 frame (valid MP3 but silent)
    const silentMp3 = Buffer.from([
      0xFF, 0xFB, 0x90, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
      0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00
    ]);
    fs.writeFileSync(outputFile, silentMp3);
    this.logger.log(`Placeholder audio generated for ${provider}: ${outputFile}`);
    return outputFile;
  }

  async listVoices(provider: TtsProvider = 'openai'): Promise<string[]> {
    if (provider === 'elevenlabs') {
      return ['Rachel', 'Domi', 'Elli', 'Clyde', 'Sarah', 'James'];
    }
    return ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'];
  }
}