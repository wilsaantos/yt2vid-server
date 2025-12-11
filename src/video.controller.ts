import { Controller, Get, Query, Res, HttpException, HttpStatus, Post, Body } from '@nestjs/common';
import { Response } from 'express';
import { VideoService } from './video.service';
import { PaymentService } from './payment.service';

@Controller('api')
export class VideoController {
  constructor(
    private readonly videoService: VideoService,
    private readonly paymentService: PaymentService
  ) {}

  @Get('info')
  async getVideoInfo(@Query('url') url: string) {
    if (!url) {
      throw new HttpException('URL é obrigatória', HttpStatus.BAD_REQUEST);
    }

    try {
      return await this.videoService.getVideoInfo(url);
    } catch (error) {
      throw new HttpException('Erro ao processar vídeo', HttpStatus.BAD_REQUEST);
    }
  }



  @Get('download')
  async downloadVideo(
    @Query('url') url: string,
    @Query('quality') quality: string,
    @Res() res: Response
  ) {
    if (!url) {
      throw new HttpException('URL é obrigatória', HttpStatus.BAD_REQUEST);
    }

    try {
      const info = await this.videoService.getVideoInfo(url);
      const stream = this.videoService.getVideoStream(url, 'lowest');
      
      res.setHeader('Content-Disposition', `attachment; filename="${info.title}.mp4"`);
      res.setHeader('Content-Type', 'video/mp4');
      
      stream.pipe(res);
    } catch (error) {
      throw new HttpException('Erro ao fazer download', HttpStatus.BAD_REQUEST);
    }
  }

  @Post('create-checkout')
  async createCheckout(@Body() body: { videoTitle: string, videoUrl: string, quality: string }) {
    try {
      return await this.paymentService.createCheckoutSession(body.videoTitle, body.videoUrl, body.quality);
    } catch (error) {
      throw new HttpException('Erro ao criar checkout', HttpStatus.BAD_REQUEST);
    }
  }

  @Get('verify-payment')
  async verifyPayment(@Query('session_id') sessionId: string) {
    try {
      return await this.paymentService.verifyPayment(sessionId);
    } catch (error) {
      throw new HttpException('Erro ao verificar pagamento', HttpStatus.BAD_REQUEST);
    }
  }

  @Get('download-premium')
  async downloadPremium(
    @Query('url') url: string,
    @Query('quality') quality: string,
    @Query('session_id') sessionId: string,
    @Res() res: Response
  ) {
    try {
      const payment = await this.paymentService.verifyPayment(sessionId);
      
      if (!payment.paid) {
        throw new HttpException('Pagamento não confirmado', HttpStatus.UNAUTHORIZED);
      }

      const info = await this.videoService.getVideoInfo(url);
      const stream = this.videoService.getVideoStream(url, 'lowest'); // Usar lowest por enquanto
      
      res.setHeader('Content-Disposition', `attachment; filename="${info.title}_HD.mp4"`);
      res.setHeader('Content-Type', 'video/mp4');
      
      stream.pipe(res);
    } catch (error) {
      throw new HttpException('Erro ao fazer download premium', HttpStatus.BAD_REQUEST);
    }
  }
}