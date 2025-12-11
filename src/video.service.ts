import { Injectable } from '@nestjs/common';
import * as ytdl from '@distube/ytdl-core';

@Injectable()
export class VideoService {
  async getVideoInfo(url: string) {
    try {
      if (!ytdl.validateURL(url)) {
        throw new Error('URL inválida');
      }
      
      const info = await ytdl.getInfo(url);
      // Obter todos os formatos com vídeo e áudio
      const videoAudioFormats = info.formats
        .filter(format => format.hasVideo && format.hasAudio && format.qualityLabel)
        .map(format => ({
          quality: format.qualityLabel as string,
          itag: format.itag,
          container: format.container as string,
          filesize: format.contentLength || '0'
        }));

      // Obter formatos apenas de vídeo (alta qualidade)
      const videoOnlyFormats = info.formats
        .filter(format => format.hasVideo && !format.hasAudio && format.qualityLabel)
        .filter(format => ['1080p', '720p', '1440p', '2160p'].includes(format.qualityLabel))
        .map(format => ({
          quality: format.qualityLabel as string,
          itag: format.itag,
          container: format.container as string,
          filesize: format.contentLength || '0'
        }));

      // Combinar formatos, priorizando os com áudio e vídeo
      const allFormats = [...videoAudioFormats, ...videoOnlyFormats];
      
      // Remover duplicatas por qualidade
      const uniqueFormats = allFormats.filter((format, index, self) => 
        index === self.findIndex(f => f.quality === format.quality)
      );

      const formats = uniqueFormats.length > 0 ? uniqueFormats : [
        { quality: '360p', itag: 18, container: 'mp4', filesize: '0' },
        { quality: '480p', itag: 135, container: 'mp4', filesize: '0' },
        { quality: '720p', itag: 136, container: 'mp4', filesize: '0' },
        { quality: '1080p', itag: 137, container: 'mp4', filesize: '0' }
      ];

      return {
        title: info.videoDetails.title,
        duration: info.videoDetails.lengthSeconds,
        thumbnail: info.videoDetails.thumbnails[0]?.url,
        formats
      };
    } catch (error) {
      console.error('Erro:', error.message);
      throw new Error('Erro ao obter informações do vídeo');
    }
  }

  getVideoStream(url: string, quality: string) {
    // Para qualidades altas, usar filtro que pode incluir apenas vídeo
    if (['720p', '1080p', '1440p', '2160p'].includes(quality)) {
      return ytdl(url, { 
        quality: 'highestvideo',
        filter: format => format.qualityLabel === quality
      });
    }
    
    // Para qualidades baixas, usar com áudio e vídeo
    return ytdl(url, { 
      quality: 'lowest',
      filter: 'audioandvideo'
    });
  }
}