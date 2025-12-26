import { Injectable } from '@nestjs/common';

import { WhatsAppService } from '../whatsapp/whatsapp.service';

@Injectable()
export class MessageService {
  constructor(private readonly whatsappService: WhatsAppService) {}

  async sendMessage(phone: string, message: string): Promise<void> {
    await this.whatsappService.sendMessage(phone, message);
  }

  getReceivedMessages() {
    return this.whatsappService.getReceivedMessages();
  }
}
