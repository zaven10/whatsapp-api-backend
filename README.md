# WhatsApp REST API Backend

A professional REST API backend for sending WhatsApp messages using NestJS, TypeScript, and Baileys library. Features QR code authentication, session persistence, and comprehensive Swagger documentation.

## Features

- ✅ **QR Code Authentication** - Authenticate via WhatsApp Web QR code
- 💾 **Session Persistence** - Sessions saved locally, no re-authentication needed
- 📤 **Send Messages** - Send text messages to any WhatsApp number
- 🔍 **Number Validation** - Automatic validation if number is registered on WhatsApp
- 📚 **Swagger Documentation** - Interactive API documentation at `/api`
- 🐳 **Docker Support** - Easy deployment with Docker and Docker Compose
- 🏗️ **NestJS Architecture** - Modular, scalable, enterprise-grade structure
- ✅ **Input Validation** - Automatic DTO validation with class-validator
- 📝 **Logging** - Comprehensive logging with Pino

## Software Architecture

The project follows a clean, modular architecture based on NestJS, adhering to the Single Responsibility Principle (SRP).

```mermaid
---
config:
  layout: elk
  theme: neo-dark
  look: neo
---
flowchart TB
 subgraph subGraph0["API Layer"]
        MC["MessageController"]
        AC["AuthController"]
  end
 subgraph subGraph1["Business Logic"]
        MS["MessageService"]
        WS["WhatsAppService"]
  end
 subgraph Infrastructure["Infrastructure"]
        WCM["WhatsAppConnectionManager"]
        WCS["WhatsAppConfigService"]
        CM["ConfigModule"]
  end
    AC --> WS
    MC --> MS
    MS --> WS
    WS --> WCM
    WCM --> WCS
    WCS --> CM
```

### Components Detail

- **WhatsAppConfigService**: Centralizes Baileys-specific configuration, version fetching, and environment mapping.
- **WhatsAppConnectionManager**: Manages the socket lifecycle, connection status (via RxJS `BehaviorSubject`), and handle automatic reconnections with exponential backoff.
- **WhatsAppService**: A coordinator service that manages message history and binds event handlers to active WhatsApp sockets.
- **MessageService**: High-level service for handling business logic related to outgoing and incoming messages.

---

## Prerequisites

- Node.js 20+ or Docker
- WhatsApp account (mobile app)
- **Environment Variables**: See [What You Need](#what-you-need) section.

## Installation

### 1. Configure Environment

Copy the example environment file and adjust values as needed:

```bash
cp .env.example .env
```

### 2. Run with npm

```bash
# Install dependencies
npm install

# Start development server
npm run start:dev
```

### 3. Run with Docker

```bash
# Build and start with Docker Compose
docker-compose up -d
```

---

## What You Need

To run this project efficiently, you must configure the folgenden environment variables in your `.env` file:

| Variable               | Default       | Description                                            |
| ---------------------- | ------------- | ------------------------------------------------------ |
| `PORT`                 | `3000`        | Port the API server will listen on                     |
| `AUTH_FOLDER`          | `./auth_info` | Directory where session credentials are stored         |
| `WA_BROWSER_NAME`      | `macOS`       | Browser name reported to WhatsApp                      |
| `WA_BROWSER_PLATFORM`  | `Chrome`      | Browser platform reported to WhatsApp                  |
| `PINO_LOG_LEVEL`       | `debug`       | Logging level (`info`, `debug`, `warn`, `error`)       |
| `WA_SYNC_FULL_HISTORY` | `false`       | Whether to sync full chat history (resource intensive) |

---

## API Endpoints

| Method | Endpoint            | Description                      |
| ------ | ------------------- | -------------------------------- |
| GET    | `/auth/qr`          | Get QR code for authentication   |
| GET    | `/auth/status`      | Check WhatsApp connection status |
| POST   | `/auth/logout`      | Logout and clear session         |
| POST   | `/message/send`     | Send a text message              |
| GET    | `/message/received` | Get history of received messages |
| GET    | `/api`              | Swagger documentation            |

## Project Structure

```
src/
├── main.ts                       # Application entry point
├── app.module.ts                 # Root module (Config & Logger init)
├── whatsapp/                     # WhatsApp Core integration
│   ├── whatsapp.module.ts
│   ├── whatsapp.service.ts       # Message coordinator
│   ├── whatsapp-config.service.ts # Baileys config management
│   └── whatsapp-connection.manager.ts # Socket lifecycle & reconnection
├── auth/                         # Authentication layer
│   └── ...
└── message/                      # Messaging layer
    └── ...
```

## Project Visual Structure

```mermaid
---
config:
  layout: dagre
  theme: neo-dark
  look: neo
---
flowchart TB
    subgraph Root["whatsapp-api"]
        subgraph src["src/"]
            direction TB
            subgraph auth["auth/"]
                auth_dto["dto/"]
                auth_ctrl["auth.controller.ts"]
                auth_mod["auth.module.ts"]
            end
            subgraph message["message/"]
                msg_dto["dto/"]
                msg_ctrl["message.controller.ts"]
                msg_mod["message.module.ts"]
                msg_svc["message.service.ts"]
            end
            subgraph whatsapp["whatsapp/"]
                wa_cfg["whatsapp-config.service.ts"]
                wa_con["whatsapp-connection.manager.ts"]
                wa_mod["whatsapp.module.ts"]
                wa_svc["whatsapp.service.ts"]
            end
            app_mod["app.module.ts"]
            main_ts["main.ts"]
        end

        subgraph conf["Configuration"]
            env[".env"]
            env_ex[".env.example"]
            nest_cli["nest-cli.json"]
            ts_conf["tsconfig.json"]
        end

        subgraph devops["DevOps"]
            docker["Dockerfile"]
            compose["docker-compose.yml"]
        end

        subgraph pkg["Package Management"]
            pkg_json["package.json"]
            pkg_lock["package-lock.json"]
        end
    end
```

---

## Session Persistence

Session data is stored in the directory specified by `AUTH_FOLDER` (default `auth_info/`). When using Docker, this is persisted in a named volume (`whatsapp-sessions`).

## License

MIT
