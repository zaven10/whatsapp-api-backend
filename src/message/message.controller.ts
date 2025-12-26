import {
  Controller,
  Get,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';

import { MessageService } from './message.service';

import { SendMessageDto, MessageResponseDto, ReceivedMessageDto } from './dto'

@ApiTags('message')
@Controller('message')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @Post('send')
  @ApiOperation({
    summary: 'Send a WhatsApp message',
    description:
      'Sends a text message to the specified phone number via WhatsApp. The phone number must be registered on WhatsApp.',
  })
  @ApiOkResponse({
    description: 'Message sent successfully',
    type: MessageResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid phone number or WhatsApp not connected',
  })
  @ApiResponse({
    status: 404,
    description: 'Phone number not registered on WhatsApp',
  })
  async sendMessage(
    @Body() sendMessageDto: SendMessageDto,
  ): Promise<MessageResponseDto> {
    try {
      await this.messageService.sendMessage(
        sendMessageDto.phone,
        sendMessageDto.message,
      );

      return {
        success: true,
        message: 'Message sent successfully',
        phone: sendMessageDto.phone,
      };
    } catch (error) {
      if (error.message.includes('not registered on WhatsApp')) {
        throw new HttpException(
          {
            success: false,
            message: error.message,
            phone: sendMessageDto.phone,
          },
          HttpStatus.NOT_FOUND,
        );
      }

      if (error.message.includes('not connected')) {
        throw new HttpException(
          {
            success: false,
            message: 'WhatsApp is not connected. Please authenticate first.',
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      throw new HttpException(
        {
          success: false,
          message: 'Failed to send message',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('received')
  @ApiOperation({
    summary: 'Get received messages history',
    description: 'Returns the last 100 received messages stored in memory.',
  })
  @ApiOkResponse({
    description: 'List of received messages',
    type: [ReceivedMessageDto],
  })
  getReceivedMessages(): ReceivedMessageDto[] {
    return this.messageService.getReceivedMessages();
  }
}
