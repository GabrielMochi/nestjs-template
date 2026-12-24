import { Body, Controller, Delete, Get, HttpCode, Param, Post, Redirect } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateShortLinkUseCase } from '@core/application/links/create-short-link.use-case';
import { DeleteShortLinkUseCase } from '@core/application/links/delete-short-link.use-case';
import { OpenShortLinkUseCase } from '@core/application/links/open-short-link.use-case';
import { CreateShortLinkDto, toShortLinkDto } from './links.dto';
import {
  CreateShortLinkSwagger,
  DeleteShortLinkSwagger,
  OpenShortLinkSwagger,
} from './links.swagger';

@ApiTags('links')
@Controller('links')
export class LinksController {
  constructor(
    private readonly createShortLink: CreateShortLinkUseCase,
    private readonly openShortLink: OpenShortLinkUseCase,
    private readonly deleteShortLink: DeleteShortLinkUseCase,
  ) {}

  @CreateShortLinkSwagger()
  @Post()
  create(@Body() body: CreateShortLinkDto) {
    return this.createShortLink.execute(body).map(toShortLinkDto);
  }

  // 302, not 301: browsers may cache a 301 for good, and then expiry and deletion do nothing.
  @OpenShortLinkSwagger()
  @Get(':alias')
  @Redirect()
  open(@Param('alias') alias: string) {
    return this.openShortLink.execute(alias).map(({ value }) => ({ url: value, statusCode: 302 }));
  }

  @DeleteShortLinkSwagger()
  @Delete(':alias')
  @HttpCode(204)
  delete(@Param('alias') alias: string) {
    return this.deleteShortLink.execute(alias);
  }
}
