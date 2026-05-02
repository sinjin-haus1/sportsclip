import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SocialPost } from './social-post.model';

export type SocialPlatform = 'tiktok' | 'instagram' | 'youtube';

export interface PostResult {
  success: boolean;
  postUrl?: string;
  error?: string;
  platformPostId?: string;
}

@Injectable()
export class SocialService {
  private readonly logger = new Logger(SocialService.name);

  constructor(@InjectModel(SocialPost.name) private postModel: Model<SocialPost>) {}

  // ─── TikTok API Integration ─────────────────────────────────────────────────

  async postToTikTok(
    videoPath: string,
    caption: string,
    hashtags: string[],
    accessToken: string,
  ): Promise<PostResult> {
    this.logger.log('TikTok API: Post video (stubbed)');

    // Stub: TikTok API v2 endpoint
    // POST https://open.tiktokapis.com/v2/post/publish/
    try {
      // Simulate API call
      // const response = await fetch('https://open.tiktokapis.com/v2/post/publish/video/init/', {
      //   method: 'POST',
      //   headers: {
      //     'Authorization': `Bearer ${accessToken}`,
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     title: caption,
      //     tags: hashtags,
      //     video_path: videoPath,
      //   }),
      // });

      const stubPostId = `tiktok_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      this.logger.log(`TikTok: Video posted (stub) — postId: ${stubPostId}`);

      return {
        success: true,
        postUrl: `https://tiktok.com/@coach/video/${stubPostId}`,
        platformPostId: stubPostId,
      };
    } catch (error) {
      this.logger.error(`TikTok post failed: ${error}`);
      return { success: false, error: String(error) };
    }
  }

  async getTikTokAuthUrl(redirectUri: string): Promise<string> {
    const clientKey = process.env.TIKTOK_CLIENT_KEY || '';
    return `https://www.tiktok.com/v2/auth/authorize?client_key=${clientKey}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&scope=video.upload,video.publish`;
  }

  // ─── Instagram API Integration ─────────────────────────────────────────────

  async postToInstagram(
    videoPath: string,
    caption: string,
    hashtags: string[],
    accessToken: string,
    instagramAccountId: string,
  ): Promise<PostResult> {
    this.logger.log('Instagram API: Post video (stubbed)');

    // Stub: Meta Graph API v18 for Instagram Reels
    // POST https://graph.instagram.com/v18.0/{ig-user-id}/media
    try {
      // const containerResponse = await fetch(
      //   `https://graph.instagram.com/v18.0/${instagramAccountId}/media`, {
      //     method: 'POST',
      //     headers: { 'Authorization': `Bearer ${accessToken}` },
      //     body: new URLSearchParams({
      //       video_url: videoPath,
      //       caption: `${caption}\n\n${hashtags.map(h => '#' + h).join(' ')}`,
      //       media_type: 'REELS',
      //     }),
      //   }
      // );

      const stubPostId = `ig_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      this.logger.log(`Instagram: Reel posted (stub) — postId: ${stubPostId}`);

      return {
        success: true,
        postUrl: `https://instagram.com/p/${stubPostId}/`,
        platformPostId: stubPostId,
      };
    } catch (error) {
      this.logger.error(`Instagram post failed: ${error}`);
      return { success: false, error: String(error) };
    }
  }

  async getInstagramAuthUrl(redirectUri: string): Promise<string> {
    const appId = process.env.META_APP_ID || '';
    return `https://www.facebook.com/v18.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=instagram_content_publish,instagram_graph_user_profile`;
  }

  // ─── YouTube API Integration ───────────────────────────────────────────────

  async postToYouTube(
    videoPath: string,
    title: string,
    description: string,
    hashtags: string[],
    accessToken: string,
  ): Promise<PostResult> {
    this.logger.log('YouTube API: Upload video (stubbed)');

    // Stub: YouTube Data API v3
    // POST https://www.googleapis.com/upload/youtube/v3/videos
    try {
      // const response = await fetch(
      //   'https://www.googleapis.com/upload/youtube/v3/videos', {
      //     method: 'POST',
      //     headers: {
      //       'Authorization': `Bearer ${accessToken}`,
      //       'Content-Type': 'video/mp4',
      //       'Upload-Type': 'resumable',
      //     },
      //     body: JSON.stringify({
      //       snippet: { title, description: `${description}\n\n${hashtags.map(h => '#' + h).join(' ')}`, tags: hashtags },
      //       status: { privacyStatus: 'public', selfDeclaredMadeForKids: false },
      //     }),
      //   }
      // );

      const stubVideoId = `yt_${Math.random().toString(36).substr(2, 11)}`;
      this.logger.log(`YouTube: Video uploaded (stub) — videoId: ${stubVideoId}`);

      return {
        success: true,
        postUrl: `https://www.youtube.com/watch?v=${stubVideoId}`,
        platformPostId: stubVideoId,
      };
    } catch (error) {
      this.logger.error(`YouTube upload failed: ${error}`);
      return { success: false, error: String(error) };
    }
  }

  async getYouTubeAuthUrl(redirectUri: string): Promise<string> {
    const clientId = process.env.GOOGLE_CLIENT_ID || '';
    return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=https://www.googleapis.com/auth/youtube.upload`;
  }

  // ─── Generic Social Post ────────────────────────────────────────────────────

  async postVideo(
    platform: SocialPlatform,
    videoPath: string,
    caption: string,
    hashtags: string[],
    accessToken: string,
    extra: Record<string, string> = {},
  ): Promise<PostResult> {
    switch (platform) {
      case 'tiktok': return this.postToTikTok(videoPath, caption, hashtags, accessToken);
      case 'instagram': return this.postToInstagram(videoPath, caption, hashtags, accessToken, extra.instagramAccountId || '');
      case 'youtube': return this.postToYouTube(videoPath, caption, hashtags.join(' '), accessToken);
      default: return { success: false, error: `Unknown platform: ${platform}` };
    }
  }

  // ─── Social Post CRUD ───────────────────────────────────────────────────────

  async queuePost(videoId: string, coachId: string, platform: string, scheduledAt?: Date): Promise<SocialPost> {
    const post = new this.postModel({ videoId, coachId, platform, status: 'queued', scheduledAt });
    return post.save();
  }

  async findByCoach(coachId: string): Promise<SocialPost[]> {
    return this.postModel.find({ coachId }).sort({ createdAt: -1 }).exec();
  }

  async findByVideo(videoId: string): Promise<SocialPost[]> {
    return this.postModel.find({ videoId }).sort({ createdAt: -1 }).exec();
  }

  async markPosted(id: string, postUrl: string): Promise<SocialPost> {
    return this.postModel.findByIdAndUpdate(id, { status: 'posted', postUrl }, { new: true }).exec();
  }

  async markFailed(id: string): Promise<SocialPost> {
    return this.postModel.findByIdAndUpdate(id, { status: 'failed' }, { new: true }).exec();
  }
}