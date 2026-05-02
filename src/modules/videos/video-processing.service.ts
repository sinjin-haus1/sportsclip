import { Injectable, Logger } from '@nestjs/common';
import * as ffmpeg from 'fluent-ffmpeg';
import * as path from 'path';
import * as fs from 'fs';
import { VIDEO_STYLES, TRENDING_HASHTAGS, SPORTS } from '../../common/constants';

export interface SceneConfig {
  drillText: string;
  hookText: string;
  style: string;
  sport: string;
  aspectRatio: '9:16' | '1:1' | '16:9';
  transcriptText: string;
  backgroundAsset?: string;
}

@Injectable()
export class VideoProcessingService {
  private readonly logger = new Logger(VideoProcessingService.name);
  private outputDir = '/tmp/sportsclip/videos';
  private assetsDir = '/tmp/sportsclip/assets';

  constructor() {
    this.ensureDirectories();
  }

  private ensureDirectories() {
    [this.outputDir, this.assetsDir].forEach(dir => {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    });
  }

  resolveAspectDimensions(ratio: string): { width: number; height: number } {
    switch (ratio) {
      case '9:16': return { width: 720, height: 1280 };
      case '1:1': return { width: 1080, height: 1080 };
      case '16:9': return { width: 1920, height: 1080 };
      default: return { width: 1080, height: 1920 };
    }
  }

  async buildVideo(sceneConfig: SceneConfig): Promise<{ videoPath: string; thumbnailPath: string }> {
    const { width, height } = this.resolveAspectDimensions(sceneConfig.aspectRatio);
    const styleConfig = VIDEO_STYLES[sceneConfig.style as keyof typeof VIDEO_STYLES] || VIDEO_STYLES.COACHING_TIPS;
    const hashtags = (TRENDING_HASHTAGS[sceneConfig.sport as keyof typeof TRENDING_HASHTAGS] || []).join(' #');
    const outputFile = path.join(this.outputDir, `video_${Date.now()}_${sceneConfig.aspectRatio.replace(':', 'x')}.mp4`);
    const thumbnailFile = outputFile.replace('.mp4', '_thumb.jpg');

    return new Promise((resolve, reject) => {
      const command = ffmpeg();

      // Create a gradient background scene as base
      command
        .fps(30)
        .videoFilters([
          // Background gradient from style color
          {
            filter: 'colorbalance',
            options: {
              ps: styleConfig.color.replace('#', ''),
            }
          },
          // Scale to target dimensions
          {
            filter: 'scale',
            options: `${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=black`
          },
          // Add hook text overlay at top
          {
            filter: 'drawtext',
            options: {
              text: sceneConfig.hookText,
              fontsize: Math.floor(height * 0.05),
              fontcolor: 'white',
              x: '(w-text_w)/2',
              y: height * 0.05,
              shadowcolor: 'black',
              shadowx: 2,
              shadowy: 2,
            }
          },
          // Add drill text in center
          {
            filter: 'drawtext',
            options: {
              text: sceneConfig.drillText,
              fontsize: Math.floor(height * 0.06),
              fontcolor: 'white',
              x: '(w-text_w)/2',
              y: '(h-text_h)/2',
              shadowcolor: 'black',
              shadowx: 3,
              shadowy: 3,
              enable: 'between(t,1,8)'
            }
          },
          // Add trending hook subtitle at bottom
          {
            filter: 'drawtext',
            options: {
              text: `#${hashtags}`,
              fontsize: Math.floor(height * 0.03),
              fontcolor: styleConfig.color,
              x: '(w-text_w)/2',
              y: height * 0.92,
              enable: 'between(t,3,10)'
            }
          }
        ])
        .on('end', () => {
          this.logger.log(`Video generated: ${outputFile}`);
          resolve({ videoPath: outputFile, thumbnailPath: thumbnailFile });
        })
        .on('error', (err) => {
          this.logger.error(`FFmpeg error: ${err.message}`);
          reject(err);
        })
        .save(outputFile);
    });
  }

  async buildAllAspectRatios(sceneConfig: SceneConfig): Promise<Record<string, { videoPath: string; thumbnailPath: string }>> {
    const ratios: Array<'9:16' | '1:1' | '16:9'> = ['9:16', '1:1', '16:9'];
    const results: Record<string, any> = {};

    for (const ratio of ratios) {
      const config = { ...sceneConfig, aspectRatio: ratio };
      results[ratio] = await this.buildVideo(config);
    }

    return results;
  }

  async generateThumbnail(videoPath: string): Promise<string> {
    const thumbPath = videoPath.replace('.mp4', '_thumb.jpg');
    return new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .screenshots({
          count: 1,
          folder: path.dirname(thumbPath),
          filename: path.basename(thumbPath),
          size: '320x320',
        })
        .on('end', () => resolve(thumbPath))
        .on('error', reject);
    });
  }

  getStyleConfig(style: string) {
    return VIDEO_STYLES[style as keyof typeof VIDEO_STYLES] || VIDEO_STYLES.COACHING_TIPS;
  }

  getHashtagsForSport(sport: string): string[] {
    return TRENDING_HASHTAGS[sport as keyof typeof TRENDING_HASHTAGS] || [];
  }

  buildHookText(sport: string, style: string): string {
    const styleConfig = VIDEO_STYLES[style as keyof typeof VIDEO_STYLES];
    return styleConfig?.hook || 'Coach\'s Tip 🔥';
  }
}