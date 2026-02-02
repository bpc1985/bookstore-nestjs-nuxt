import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import * as path from 'path';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const databaseUrl = process.env.DATABASE_URL || 'file:./bookstore.db';
    
    let adapterUrl = databaseUrl;
    if (databaseUrl.startsWith('file:')) {
      const filePath = databaseUrl.replace('file:', '');
      adapterUrl = path.resolve(process.cwd(), filePath);
    }
    
    const adapter = new PrismaBetterSqlite3({
      url: adapterUrl,
    });

    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
