import { ApiProperty } from '@nestjs/swagger';

export class ReceivedMessageDto {
  @ApiProperty({
    description: 'Sender phone number or JID',
    example: '1234567890@s.whatsapp.net',
  })
  from: string;

  @ApiProperty({
    description: 'Message content',
    example: 'Hello!',
  })
  text: string;

  @ApiProperty({
    description: 'Message timestamp',
    example: 1703584800,
  })
  timestamp: number;

  @ApiProperty({
    description: 'Whether the message was sent by the bot itself',
    example: false,
  })
  fromMe: boolean;
}
