import { relations } from "drizzle-orm";
import { users, boxes, albums, photos } from "./schema";

export const usersRelations = relations(users, ({ many }) => ({
  boxes: many(boxes),
}));

export const boxesRelations = relations(boxes, ({ one, many }) => ({
  user: one(users, { fields: [boxes.userId], references: [users.id] }),
  albums: many(albums),
}));

export const albumsRelations = relations(albums, ({ one, many }) => ({
  box: one(boxes, { fields: [albums.boxId], references: [boxes.id] }),
  photos: many(photos),
}));

export const photosRelations = relations(photos, ({ one }) => ({
  album: one(albums, { fields: [photos.albumId], references: [albums.id] }),
}));
