import { ApiProperty } from '@nestjs/swagger';

import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class SendMessageDto {
  @ApiProperty({
    description: 'Phone number in international format (with or without +)',
    example: '+1234567890',
  })
  @IsNotEmpty()
  @IsString()
  @Matches(/^\+?[1-9]\d{1,14}$/, {
    message: 'Phone number must be in valid international format',
  })
  phone: string;

  @ApiProperty({
    description: 'Text message to send',
    example: 'Hello from WhatsApp API!',
  })
  @IsNotEmpty()
  @IsString()
  message: string;
}
