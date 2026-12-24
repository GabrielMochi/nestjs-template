import { Module } from '@nestjs/common';
import { LinksModule } from '@modules/links/links.module';
import { LinksController } from './links.controller';

@Module({
  imports: [LinksModule],
  controllers: [LinksController],
})
export class LinksHttpModule {}
