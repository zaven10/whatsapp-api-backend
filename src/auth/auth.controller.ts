import {
  Controller,
  Get,
  Post,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiOkResponse,
} from '@nestjs/swagger';

import { WhatsAppService } from '../whatsapp/whatsapp.service';

import { QRResponseDto, StatusResponseDto } from './dto'

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly whatsappService: WhatsAppService) {}

  @Get('qr')
  @ApiOperation({
    summary: 'Get QR code for WhatsApp authentication',
    description:
      'Returns a base64 encoded QR code image. Scan this with your WhatsApp mobile app to authenticate.',
  })
  @ApiOkResponse({
    description: 'QR code generated successfully',
    type: QRResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'WhatsApp is already connected or QR code not available',
  })
  async getQRCode(): Promise<QRResponseDto> {
    if (this.whatsappService.isWhatsAppConnected()) {
      throw new HttpException(
        'WhatsApp is already connected',
        HttpStatus.BAD_REQUEST,
      );
    }

    const qrCode = await this.whatsappService.getQRCodeDataURL();

    if (!qrCode) {
      throw new HttpException(
        'QR code not available yet. Please try again in a moment.',
        HttpStatus.BAD_REQUEST,
      );
    }

    return {
      qrCode,
      message: 'Scan this QR code with WhatsApp',
    };
  }

  @Get('status')
  @ApiOperation({
    summary: 'Check WhatsApp connection status',
    description: 'Returns whether the WhatsApp connection is active.',
  })
  @ApiOkResponse({
    description: 'Connection status retrieved',
    type: StatusResponseDto,
  })
  getStatus(): StatusResponseDto {
    const connected = this.whatsappService.isWhatsAppConnected();

    return {
      connected,
      message: connected
        ? 'WhatsApp is connected'
        : 'WhatsApp is not connected',
    };
  }

  @Post('logout')
  @ApiOperation({
    summary: 'Logout from WhatsApp',
    description: 'Disconnects from WhatsApp and clears the session.',
  })
  @ApiOkResponse({
    description: 'Logged out successfully',
  })
  async logout(): Promise<{ message: string }> {
    await this.whatsappService.logout();
    
    return { message: 'Logged out successfully' };
  }
}
