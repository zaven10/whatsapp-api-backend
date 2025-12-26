import { Module, Global } from '@nestjs/common';

import { WhatsAppService } from './whatsapp.service';
import { WhatsAppConfigService } from './whatsapp-config.service';

import { WhatsAppConnectionManager } from './whatsapp-connection.manager';

@Global()
@Module({
  providers: [WhatsAppService, WhatsAppConfigService, WhatsAppConnectionManager],
  exports: [WhatsAppService, WhatsAppConfigService, WhatsAppConnectionManager],
})
export class WhatsAppModule {}
