import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';

import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  WASocket,
} from '@whiskeysockets/baileys';

import { Boom } from '@hapi/boom';

import * as fs from 'fs';
import * as path from 'path';

import NodeCache from 'node-cache';

import { BehaviorSubject, Observable } from 'rxjs';

import { WhatsAppConfigService } from './whatsapp-config.service';

@Injectable()
export class WhatsAppConnectionManager implements OnModuleDestroy {
  private readonly logger = new Logger(WhatsAppConnectionManager.name);
  private socket: WASocket | null = null;
  private readonly socket$ = new BehaviorSubject<WASocket | null>(null);
  private readonly connectionStatus$ = new BehaviorSubject<boolean>(false);
  private readonly qrCode$ = new BehaviorSubject<string | null>(null);
  private isReconnecting = false;
  private reconnectionTimeout: NodeJS.Timeout | null = null;
  private retryAttempt = 0;
  private readonly MAX_RETRY_DELAY = 30000; // 30 seconds

  constructor(private readonly configService: WhatsAppConfigService) {}

  onModuleDestroy() {
    this.cleanup();
  }

  get socketEvents$(): Observable<WASocket | null> {
    return this.socket$.asObservable();
  }

  get socketInstance(): WASocket | null {
    return this.socket;
  }

  get status$(): Observable<boolean> {
    return this.connectionStatus$.asObservable();
  }

  get qr$(): Observable<string | null> {
    return this.qrCode$.asObservable();
  }

  isConnected(): boolean {
    return this.connectionStatus$.value;
  }

  getQRCode(): string | null {
    return this.qrCode$.value;
  }

  async connect(msgRetryCounterCache: NodeCache): Promise<WASocket | undefined> {
    if (this.isReconnecting) return;

    try {
      const { state, saveCreds } = await useMultiFileAuthState(this.configService.authFolder);

      const config = await this.configService.getBaileysConfig(state, msgRetryCounterCache);

      this.cleanupSocket();

      this.socket = makeWASocket(config);

      this.socket$.next(this.socket);

      this.socket.ev.on('creds.update', saveCreds);

      this.socket.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
          this.qrCode$.next(qr);
        }

        if (connection === 'open') {
          this.logger.log('WhatsApp connection established successfully');
          this.connectionStatus$.next(true);
          this.qrCode$.next(null);
          this.isReconnecting = false;
          this.retryAttempt = 0;
          return;
        }

        if (connection === 'close') {
          const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode;
          const isLoggedOut = statusCode === DisconnectReason.loggedOut;

          this.logger.warn(`Connection closed (Reason: ${statusCode})`);
          this.connectionStatus$.next(false);
          this.qrCode$.next(null);

          if (isLoggedOut) {
            this.logger.warn('Logged out, clearing session and preparing for new QR');
            this.clearAuthInfo();
          }

          this.handleReconnect();
        }
      });

      return this.socket;
    } catch (error) {
      this.logger.error('Failed to connect to WhatsApp', error);
      this.handleReconnect();
    }
  }

  private handleReconnect() {
    if (this.isReconnecting) return;

    this.isReconnecting = true;
    this.retryAttempt++;
    
    const delay = Math.min(Math.pow(2, this.retryAttempt) * 1000, this.MAX_RETRY_DELAY);
    
    this.logger.log(`Scheduling reconnection in ${delay / 1000} seconds (Attempt: ${this.retryAttempt})...`);

    if (this.reconnectionTimeout) {
      clearTimeout(this.reconnectionTimeout);
    }

    this.reconnectionTimeout = setTimeout(async () => {
      this.isReconnecting = false;

      await this.connect(new NodeCache());
    }, delay);
  }

  private cleanupSocket() {
    if (this.socket) {
      this.socket.ev.removeAllListeners('connection.update');

      this.socket.ev.removeAllListeners('creds.update');
      
      this.socket.ev.removeAllListeners('messages.upsert');
      
      this.socket = null;
      
      this.socket$.next(null);
    }
  }

  private cleanup() {
    if (this.reconnectionTimeout) {
      clearTimeout(this.reconnectionTimeout);
    }

    this.cleanupSocket();
  }

  async logout(): Promise<void> {
    if (!this.socket) return;

    try {
      await this.socket.logout();
    } catch (error) {
      this.logger.error('Error during logout', error);
    }

    this.connectionStatus$.next(false);

    this.qrCode$.next(null);
    
    this.clearAuthInfo();
  }

  private clearAuthInfo() {
    try {
      const folder = this.configService.authFolder;

      if (fs.existsSync(folder)) {
        const files = fs.readdirSync(folder);

        for (const file of files) {
          const filePath = path.join(folder, file);

          fs.rmSync(filePath, { recursive: true, force: true });
        }

        this.logger.log(`Cleared contents of auth info directory: ${folder}`);
      }
    } catch (error) {
      this.logger.error('Failed to clear auth_info', error);
    }
  }
}
