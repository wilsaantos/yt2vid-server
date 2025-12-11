import { Module } from '@nestjs/common';
import { VideoController } from './video.controller';
import { VideoService } from './video.service';
import { PaymentService } from './payment.service';

@Module({
  controllers: [VideoController],
  providers: [VideoService, PaymentService],
})
export class AppModule {}