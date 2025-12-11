import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';

@Injectable()
export class PaymentService {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-11-17.clover',
    });
  }

  async createCheckoutSession(videoTitle: string, videoUrl: string, quality: string) {
    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'brl',
              product_data: {
                name: `Download HD - ${videoTitle}`,
                description: 'Download em alta qualidade (720p+)',
              },
              unit_amount: 199, // R$ 1,99 em centavos
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${process.env.CORS_ORIGIN}/success?session_id={CHECKOUT_SESSION_ID}&url=${encodeURIComponent(videoUrl)}&quality=${quality}`,
        cancel_url: `${process.env.CORS_ORIGIN}/`,
        metadata: {
          video_title: videoTitle,
          video_url: videoUrl,
          quality: quality,
        },
      });

      return { sessionId: session.id, url: session.url };
    } catch (error) {
      throw new Error('Erro ao criar sessão de pagamento');
    }
  }

  async verifyPayment(sessionId: string) {
    try {
      const session = await this.stripe.checkout.sessions.retrieve(sessionId);
      return {
        paid: session.payment_status === 'paid',
        metadata: session.metadata
      };
    } catch (error) {
      throw new Error('Erro ao verificar pagamento');
    }
  }
}