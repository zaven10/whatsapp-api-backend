import { Injectable } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import { AuthenticationState, WASocket, fetchLatestBaileysVersion } from '@whiskeysockets/baileys';

import pino from 'pino';

import NodeCache from 'node-cache';

@Injectable()
export class WhatsAppConfigService {
  constructor(private readonly configService: ConfigService) {}

  async getBaileysConfig(state: AuthenticationState, msgRetryCounterCache: NodeCache) {
    const { version } = await fetchLatestBaileysVersion();
    
    return {
      version,
      auth: state,
      logger: pino({ level: this.configService.get<string>('PINO_LOG_LEVEL', 'debug') }) as any,
      browser: [
        this.configService.get<string>('WA_BROWSER_NAME', 'macOS'),
        this.configService.get<string>('WA_BROWSER_PLATFORM', 'Chrome'),
        this.configService.get<string>('WA_BROWSER_VERSION', '121.0.0.0'),
      ] as [string, string, string],
      printQRInTerminal: false,
      mobile: false,
      msgRetryCounterCache,
      connectTimeoutMs: 60000,
      defaultQueryTimeoutMs: 60000,
      keepAliveIntervalMs: 15000,
      retryRequestDelayMs: 5000,
      markOnlineOnConnect: true,
      generateHighQualityLinkPreview: true,
      syncFullHistory: this.configService.get<boolean>('WA_SYNC_FULL_HISTORY', false),
      shouldSyncHistoryMessage: () => true,
      getMessage: async () => undefined,
    };
  }

  get authFolder(): string {
    return this.configService.get<string>('AUTH_FOLDER', './auth_info');
  }
}
