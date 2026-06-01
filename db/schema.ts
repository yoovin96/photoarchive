import {
  mysqlTable,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  int,
  mysqlEnum,
} from "drizzle-orm/mysql-core";

/* ── Users (auth feature) ── */
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/* ── Boxes ── */
export const boxes = mysqlTable("boxes", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true })
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  label: varchar("label", { length: 255 }).notNull(),
  skin: varchar("skin", { length: 50 }).default("default").notNull(),
  bgImage: varchar("bgImage", { length: 255 }).default("/bg_box.png"),
  boxImage: varchar("boxImage", { length: 255 }).default("/box.png"),
  ox: int("ox").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export type Box = typeof boxes.$inferSelect;
export type InsertBox = typeof boxes.$inferInsert;

/* ── Albums ── */
export const albums = mysqlTable("albums", {
  id: serial("id").primaryKey(),
  boxId: bigint("boxId", { mode: "number", unsigned: true })
    .notNull()
    .references(() => boxes.id, { onDelete: "cascade" }),
  design: int("design").notNull(),
  designVariant: varchar("designVariant", { length: 10 }).default("A").notNull(),
  color: varchar("color", { length: 20 }).default("black").notNull(),
  title: varchar("title", { length: 255 }).notNull().default("새 앨범"),
  tags: text("tags"), // comma-separated tags
  shareSlug: varchar("shareSlug", { length: 64 }).unique(),
  isShared: int("isShared", { unsigned: true }).default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export type Album = typeof albums.$inferSelect;
export type InsertAlbum = typeof albums.$inferInsert;

/* ── Photos ── */
export const photos = mysqlTable("photos", {
  id: serial("id").primaryKey(),
  albumId: bigint("albumId", { mode: "number", unsigned: true })
    .notNull()
    .references(() => albums.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  posX: int("posX").default(0).notNull(),
  posY: int("posY").default(0).notNull(),
  zoom: int("zoom").default(100).notNull(), // stored as percentage
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Photo = typeof photos.$inferSelect;
export type InsertPhoto = typeof photos.$inferInsert;
