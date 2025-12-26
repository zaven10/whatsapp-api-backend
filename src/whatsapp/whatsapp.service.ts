import { Injectable, OnModuleInit, Logger, OnModuleDestroy } from '@nestjs/common';

import { WASocket } from '@whiskeysockets/baileys';

import * as QRCode from 'qrcode';

import NodeCache from 'node-cache';

import { WhatsAppConnectionManager } from './whatsapp-connection.manager';

export interface ReceivedMessage {
  from: string;
  text: string;
  timestamp: number;
  fromMe: boolean;
}

@Injectable()
export class WhatsAppService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(WhatsAppService.name);
  private readonly receivedMessages: ReceivedMessage[] = [];
  private readonly MAX_MESSAGES = 100;
  private readonly msgRetryCounterCache = new NodeCache();

  constructor(private readonly connectionManager: WhatsAppConnectionManager) {}
  onModuleDestroy() {
    throw new Error('Method not implemented.');
  }

  async onModuleInit() {
    this.logger.log('Initializing WhatsApp service...');
    await this.initConnection();
  }

  private async initConnection() {
    this.connectionManager.socketEvents$.subscribe((socket) => {
      if (socket) {
        this.setupMessageHandler(socket);
      }
    });

    await this.connectionManager.connect(this.msgRetryCounterCache);
  }

  private setupMessageHandler(socket: WASocket) {
    socket.ev.on('messages.upsert', async (upsert) => {
      if (upsert.type !== 'notify') return;

      for (const msg of upsert.messages) {
        const text = this.extractTextFromMessage(msg.message);

        if (!text) continue;

        const received: ReceivedMessage = {
          from: msg.key.remoteJid || 'unknown',
          text,
          timestamp: msg.messageTimestamp as number,
          fromMe: !!msg.key.fromMe,
        };

        this.receivedMessages.unshift(received);

        if (this.receivedMessages.length > this.MAX_MESSAGES) {
          this.receivedMessages.pop();
        }

        this.logger.log(`Received message from ${received.from}: ${text.substring(0, 50)}`);
      }
    });
  }

  getQRCode(): string | null {
    const qr = this.connectionManager.getQRCode();
    if (!qr) return null;
    
    return qr;
  }

  async getQRCodeDataURL(): Promise<string | null> {
    const qr = this.connectionManager.getQRCode();

    if (!qr) return null;
    
    try {
      return await QRCode.toDataURL(qr);
    } catch (e) {
      this.logger.error('Failed to generate QR Code image', e);
    
      return null;
    }
  }

  getReceivedMessages(): ReceivedMessage[] {
    return this.receivedMessages;
  }

  isWhatsAppConnected(): boolean {
    return this.connectionManager.isConnected();
  }

  async logout(): Promise<void> {
    await this.connectionManager.logout();
  }

  async sendMessage(phone: string, message: string): Promise<void> {
    if (!this.isWhatsAppConnected()) {
      throw new Error('WhatsApp is not connected');
    }

    const socket = this.connectionManager.socketInstance;

    if (!socket) throw new Error('WhatsApp socket is not initialized');

    const jid = this.formatPhoneNumber(phone);
    
    const [result] = await socket.onWhatsApp(jid);
    
    if (!result || !result.exists) {
      throw new Error(`Phone number ${phone} is not registered on WhatsApp`);
    }

    await socket.sendMessage(result.jid, { text: message });

    this.logger.log(`Message sent to ${phone}`);
  }

  private formatPhoneNumber(phone: string): string {
    let cleaned = phone.replace(/\D/g, '');

    if (cleaned.startsWith('+')) {
      cleaned = cleaned.substring(1);
    }
    
    return `${cleaned}@s.whatsapp.net`;
  }

  private extractTextFromMessage(message: any): string | null {
    if (!message) return null;

    return (
      message.conversation ||
      message.extendedTextMessage?.text ||
      message.imageMessage?.caption ||
      message.videoMessage?.caption ||
      message.templateButtonReplyMessage?.selectedId ||
      message.buttonsResponseMessage?.selectedButtonId ||
      message.listResponseMessage?.title ||
      null
    );
  }
}

