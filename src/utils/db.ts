
import mysql from 'mysql2/promise';
import postgres from 'postgres';

export const core_kon = postgres({
    host: process.env.CORE_KON_HOST,
    port: Number(process.env.CORE_KON_PORT),
    user: process.env.CORE_KON_USER,
    password: process.env.CORE_KON_PASSWORD,
    database: process.env.CORE_KON_DB_NAME,
    connection: { search_path: process.env.CORE_KON_SCHEMA },
    max: 50,
    idle_timeout: 30,
});

export const hris = mysql.createPool({
    host: process.env.HRIS_HOST,
    port: Number(process.env.HRIS_PORT),
    user: process.env.HRIS_USER,
    password: process.env.HRIS_PASSWORD,
    database: process.env.HRIS_NAME,
    waitForConnections: true,
    connectionLimit: 50,
    queueLimit: 0
});

export const hos = mysql.createPool({
    host: process.env.HOS_HOST,
    port: Number(process.env.HOS_PORT),
    user: process.env.HOS_USER,
    password: process.env.HOS_PASSWORD,
    database: process.env.HOS_NAME,
    waitForConnections: true,
    connectionLimit: 50,
    queueLimit: 0
});
