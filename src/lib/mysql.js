import "server-only";
import mysql from "mysql2/promise";

const globalForMysql = globalThis;

export function isMysqlConfigured() {
  return Boolean(
    process.env.MYSQL_HOST
    && process.env.MYSQL_DATABASE
    && process.env.MYSQL_USER
    && process.env.MYSQL_PASSWORD
  );
}

export function getMysqlPool() {
  if (!isMysqlConfigured()) {
    throw new Error(
      "MySQL belum dikonfigurasi. Isi MYSQL_HOST, MYSQL_DATABASE, MYSQL_USER, dan MYSQL_PASSWORD pada environment server."
    );
  }

  if (!globalForMysql.__jelajahBrebesMysqlPool) {
    const port = Number(process.env.MYSQL_PORT || 3306);
    const connectionLimit = Number(process.env.MYSQL_CONNECTION_LIMIT || 10);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error("MYSQL_PORT harus berupa nomor port yang valid.");
    }
    if (!Number.isInteger(connectionLimit) || connectionLimit < 1 || connectionLimit > 50) {
      throw new Error("MYSQL_CONNECTION_LIMIT harus berupa bilangan bulat antara 1 dan 50.");
    }

    globalForMysql.__jelajahBrebesMysqlPool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      port,
      database: process.env.MYSQL_DATABASE,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      connectionLimit,
      waitForConnections: true,
      queueLimit: 0,
      timezone: "Z",
      charset: "utf8mb4",
      enableKeepAlive: true,
      dateStrings: true,
    });
  }

  return globalForMysql.__jelajahBrebesMysqlPool;
}

export async function query(sql, values = []) {
  const [rows] = await getMysqlPool().execute(sql, values);
  return rows;
}

export async function withMysqlTransaction(callback) {
  const connection = await getMysqlPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
