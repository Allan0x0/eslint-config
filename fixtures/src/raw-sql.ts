declare const prisma: { $queryRawUnsafe(q: string): unknown; $executeRawUnsafe(q: string): unknown };
declare const sql: { unsafe(q: string): unknown };
export const a = prisma.$queryRawUnsafe("select 1");
export const b = prisma.$executeRawUnsafe("delete from t");
export const c = sql.unsafe("select 1");
// eslint-disable-next-line no-restricted-properties -- query text is a constant, no user input
export const d = prisma.$queryRawUnsafe("select 2");
