import { ApiProperty } from '@nestjs/swagger';

export class MessageResponseDto {
  @ApiProperty({
    description: 'Success status',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'Response message',
    example: 'Message sent successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Phone number the message was sent to',
    example: '+1234567890',
    required: false,
  })
  phone?: string;
}
