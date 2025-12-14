import { ZenStackClient } from '@zenstackhq/orm';
import SQLite from 'better-sqlite3';
import { SqliteDialect } from 'kysely';
import { schema } from './zenstack/schema';

async function main() {
    const db = new ZenStackClient(schema, {
        dialect: new SqliteDialect({
            database: new SQLite('./zenstack/dev.db'),
        }),
    });

    // clean up
    await db.chat.deleteMany();

    const tgMessage = await db.telegramMessage.create({
        data: {
            tgId: 1n,
        },
    });
    console.log('Created tg message:', tgMessage);

    const discordMessage = await db.discordMessage.create({
        data: {
            discordId: 1,
        },
    });
    console.log('Created discord message:', discordMessage);

    const chat = await db.chat.create({
        data: {
            messages: {
                connect: [{ id: tgMessage.id }, { id: discordMessage.id }],
            },
        },
        include: { messages: true },
    });
    console.log('Created chat:', chat);

    const messages = await db.message.findMany({
        where: {
            chatId: chat.id,
        },
    });
    console.log('Messages in the chat:', messages);
}

main();
