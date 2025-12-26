import { ApiProperty } from '@nestjs/swagger';

export class QRResponseDto {
  @ApiProperty({
    description: 'Base64 encoded QR code image',
    example: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...',
  })
  qrCode: string;

  @ApiProperty({
    description: 'Message indicating the status',
    example: 'Scan this QR code with WhatsApp',
  })
  message: string;
}
