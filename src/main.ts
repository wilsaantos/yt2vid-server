import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

// Limpeza automática de player scripts
function cleanupPlayerScripts() {
  try {
    const files = fs.readdirSync(process.cwd());
    const playerScripts = files.filter(file => file.includes('player-script.js'));
    
    playerScripts.forEach(file => {
      const filePath = path.join(process.cwd(), file);
      fs.unlinkSync(filePath);
      console.log(`🗑️ Removido: ${file}`);
    });
  } catch (error) {
    console.log('Erro na limpeza:', error.message);
  }
}

// Executar limpeza a cada 30 minutos
setInterval(cleanupPlayerScripts, 30 * 60 * 1000);

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.enableCors({
    origin: [process.env.CORS_ORIGIN || 'http://localhost:5173'],
    credentials: true,
  });
  
  await app.listen(process.env.PORT || 3001);
  console.log('🚀 Server running on http://localhost:3001');
  
  // Limpeza inicial
  cleanupPlayerScripts();
}
bootstrap();