import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  HttpStatus,
  Param,
  ParseFilePipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseFilters,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  mediaFilterSchema,
  updateMediaSchema,
  uploadMediaSchema,
  type HttpResponse,
  type MediaFilterRequest,
  type MediaResponse,
  type PaginatedResponse,
  type UpdateMediaRequest,
  type UploadMediaRequest,
} from '@svntravel/contract';
import { memoryStorage } from 'multer';

import {
  ALLOWED_MIME_REGEX,
  MAX_FILE_SIZE_BYTES,
} from '#src/_common/constants/storage.constant.js';
import {
  FileRequiredException,
  FileTypeInvalidException,
} from '#src/_common/exceptions/storage.exception.js';
import type { Actor } from '#src/auth/auth.interface.js';
import { CurrentActor } from '#src/auth/current-actor.decorator.js';
import { JwtAuthGuard } from '#src/auth/jwt-auth.guard.js';

import { MediaService } from './media.service.js';
import { UploadExceptionFilter } from './upload-exception.filter.js';

@Controller('cms/media')
export class MediaCmsController {
  constructor(private readonly mediaService: MediaService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getMediaList(
    @CurrentActor() actor: Actor,
    @Query({ schema: mediaFilterSchema }) mediaFilterRequest: MediaFilterRequest,
  ): Promise<HttpResponse<PaginatedResponse<MediaResponse>>> {
    const mediaPage = await this.mediaService.findAll(actor, mediaFilterRequest);

    return { statusCode: HttpStatus.OK, message: 'Media retrieved', data: mediaPage };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseFilters(UploadExceptionFilter)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_FILE_SIZE_BYTES },
    }),
  )
  async uploadMedia(
    @CurrentActor() actor: Actor,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new FileTypeValidator({
            fileType: ALLOWED_MIME_REGEX,
            errorMessage: 'FILE_TYPE_INVALID',
            overrideMimeType: true,
          }),
        ],
        exceptionFactory: (error: string) => {
          if (error === 'FILE_TYPE_INVALID') throw new FileTypeInvalidException();
          throw new FileRequiredException();
        },
      }),
    )
    file: Express.Multer.File,
    @Body({ schema: uploadMediaSchema }) uploadMediaRequest: UploadMediaRequest,
  ): Promise<HttpResponse<MediaResponse>> {
    const media = await this.mediaService.upload(actor, file, uploadMediaRequest);

    return { statusCode: HttpStatus.CREATED, message: 'Media uploaded', data: media };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getMedia(
    @Param('id') mediaId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<MediaResponse>> {
    const media = await this.mediaService.findOne(mediaId, actor);

    return { statusCode: HttpStatus.OK, message: 'Media retrieved', data: media };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateMedia(
    @Param('id') mediaId: string,
    @CurrentActor() actor: Actor,
    @Body({ schema: updateMediaSchema }) updateMediaRequest: UpdateMediaRequest,
  ): Promise<HttpResponse<MediaResponse>> {
    const media = await this.mediaService.update(mediaId, actor, updateMediaRequest);

    return { statusCode: HttpStatus.OK, message: 'Media updated', data: media };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteMedia(
    @Param('id') mediaId: string,
    @CurrentActor() actor: Actor,
  ): Promise<HttpResponse<undefined>> {
    await this.mediaService.remove(mediaId, actor);

    return { statusCode: HttpStatus.OK, message: 'Media deleted' };
  }
}
