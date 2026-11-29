import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

import { UPLOAD_FILE_PATH } from './constants';

@Controller('uploads')
export class UploadsController {
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      fileFilter: (_req, file, callback) => {
        if (file.mimetype.toLowerCase() !== 'application/json') {
          return callback(
            new BadRequestException('Only json files are allowed'),
            false,
          );
        }
        return callback(null, true);
      },
      storage: diskStorage({
        destination: UPLOAD_FILE_PATH,
        filename: (_req, file, callback) => {
          const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          const fileName = `${file.fieldname}-${uniqueSuffix}.json`;
          callback(null, fileName);
        },
      }),
    }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return {
      message: 'File uploaded successfully',
      fileName: file.filename,
    };
  }
}
