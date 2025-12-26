import { ApiProperty } from '@nestjs/swagger';

export class StatusResponseDto {
  @ApiProperty({
    description: 'Whether WhatsApp is connected',
    example: true,
  })
  connected: boolean;

  @ApiProperty({
    description: 'Status message',
    example: 'WhatsApp is connected',
  })
  message: string;
}
