import { Module } from '@nestjs/common';
import { ConfigModule } from '@infrastructure/config/config.module';
import { HealthHttpModule } from '@presentation/http/controllers/health/health-http.module';
import { LinksHttpModule } from '@presentation/http/controllers/links/links-http.module';

@Module({
  imports: [ConfigModule, HealthHttpModule, LinksHttpModule],
})
export class AppModule {}
