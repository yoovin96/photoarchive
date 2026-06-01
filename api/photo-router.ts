import { z } from "zod";
import { eq, and, asc } from "drizzle-orm";
import { createRouter, authedQuery, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { boxes, albums, photos } from "@db/schema";

export const photoRouter = createRouter({
  listByAlbum: authedQuery
    .input(z.object({ albumId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = getDb();
      // Verify ownership
      const [album] = await db
        .select()
        .from(albums)
        .where(eq(albums.id, input.albumId));
      if (!album) throw new Error("Album not found");

      const [box] = await db
        .select()
        .from(boxes)
        .where(and(eq(boxes.id, album.boxId), eq(boxes.userId, ctx.user.id)));
      if (!box) throw new Error("Unauthorized");

      return db
        .select()
        .from(photos)
        .where(eq(photos.albumId, input.albumId))
        .orderBy(asc(photos.sortOrder));
    }),

  // Public photos for shared albums
  listPublic: publicQuery
    .input(z.object({ albumId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [album] = await db
        .select()
        .from(albums)
        .where(eq(albums.id, input.albumId));
      if (!album || album.isShared !== 1) throw new Error("Not found");

      return db
        .select()
        .from(photos)
        .where(eq(photos.albumId, input.albumId))
        .orderBy(asc(photos.sortOrder));
    }),

  create: authedQuery
    .input(
      z.object({
        albumId: z.number(),
        url: z.string(),
        posX: z.number().optional(),
        posY: z.number().optional(),
        zoom: z.number().optional(),
        sortOrder: z.number().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      // Verify ownership
      const [album] = await db
        .select()
        .from(albums)
        .where(eq(albums.id, input.albumId));
      if (!album) throw new Error("Album not found");

      const [box] = await db
        .select()
        .from(boxes)
        .where(and(eq(boxes.id, album.boxId), eq(boxes.userId, ctx.user.id)));
      if (!box) throw new Error("Unauthorized");

      // Check max photos
      const existing = await db
        .select()
        .from(photos)
        .where(eq(photos.albumId, input.albumId));
      if (existing.length >= 60) throw new Error("Max 60 photos per album");

      const [photo] = await db.insert(photos).values({
        albumId: input.albumId,
        url: input.url,
        posX: input.posX ?? 0,
        posY: input.posY ?? 0,
        zoom: input.zoom ?? 100,
        sortOrder: input.sortOrder ?? existing.length,
      });
      return { id: Number(photo.insertId) };
    }),

  // Bulk create for multiple photos
  createMany: authedQuery
    .input(
      z.object({
        albumId: z.number(),
        photos: z.array(
          z.object({
            url: z.string(),
            posX: z.number().optional(),
            posY: z.number().optional(),
            zoom: z.number().optional(),
          }),
        ),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const [album] = await db
        .select()
        .from(albums)
        .where(eq(albums.id, input.albumId));
      if (!album) throw new Error("Album not found");

      const [box] = await db
        .select()
        .from(boxes)
        .where(and(eq(boxes.id, album.boxId), eq(boxes.userId, ctx.user.id)));
      if (!box) throw new Error("Unauthorized");

      const existing = await db
        .select()
        .from(photos)
        .where(eq(photos.albumId, input.albumId));
      const remaining = 60 - existing.length;
      const toInsert = input.photos.slice(0, remaining);

      if (toInsert.length === 0) return { inserted: 0 };

      let order = existing.length;
      for (const p of toInsert) {
        await db.insert(photos).values({
          albumId: input.albumId,
          url: p.url,
          posX: p.posX ?? 0,
          posY: p.posY ?? 0,
          zoom: p.zoom ?? 100,
          sortOrder: order++,
        });
      }
      return { inserted: toInsert.length };
    }),

  update: authedQuery
    .input(
      z.object({
        id: z.number(),
        posX: z.number().optional(),
        posY: z.number().optional(),
        zoom: z.number().optional(),
        sortOrder: z.number().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const { id, ...data } = input;

      const [photo] = await db
        .select()
        .from(photos)
        .where(eq(photos.id, id));
      if (!photo) throw new Error("Photo not found");

      const [album] = await db
        .select()
        .from(albums)
        .where(eq(albums.id, photo.albumId));
      if (!album) throw new Error("Album not found");

      const [box] = await db
        .select()
        .from(boxes)
        .where(and(eq(boxes.id, album.boxId), eq(boxes.userId, ctx.user.id)));
      if (!box) throw new Error("Unauthorized");

      await db.update(photos).set(data).where(eq(photos.id, id));
      return { success: true };
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const [photo] = await db
        .select()
        .from(photos)
        .where(eq(photos.id, input.id));
      if (!photo) throw new Error("Photo not found");

      const [album] = await db
        .select()
        .from(albums)
        .where(eq(albums.id, photo.albumId));
      if (!album) throw new Error("Album not found");

      const [box] = await db
        .select()
        .from(boxes)
        .where(and(eq(boxes.id, album.boxId), eq(boxes.userId, ctx.user.id)));
      if (!box) throw new Error("Unauthorized");

      await db.delete(photos).where(eq(photos.id, input.id));
      return { success: true };
    }),

  reorder: authedQuery
    .input(
      z.object({
        albumId: z.number(),
        photoIds: z.array(z.number()),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const [album] = await db
        .select()
        .from(albums)
        .where(eq(albums.id, input.albumId));
      if (!album) throw new Error("Album not found");

      const [box] = await db
        .select()
        .from(boxes)
        .where(and(eq(boxes.id, album.boxId), eq(boxes.userId, ctx.user.id)));
      if (!box) throw new Error("Unauthorized");

      for (let i = 0; i < input.photoIds.length; i++) {
        await db
          .update(photos)
          .set({ sortOrder: i })
          .where(eq(photos.id, input.photoIds[i]));
      }
      return { success: true };
    }),
});
