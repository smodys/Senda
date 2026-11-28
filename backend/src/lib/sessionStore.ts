import "dotenv/config";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";

const MySQLStore = MySQLStoreFactory(session);

const databaseUrl = new URL(process.env.DATABASE_URL!);

export const sessionStore: session.Store = new MySQLStore({
    host: databaseUrl.hostname,
    port: Number(databaseUrl.port || 3306),
    user: decodeURIComponent(databaseUrl.username),
    password: decodeURIComponent(databaseUrl.password),
    database: databaseUrl.pathname.slice(1),

    createDatabaseTable: true,

    schema: {
        tableName: "sessions"
    }
});