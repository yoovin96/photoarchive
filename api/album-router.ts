import { z } from "zod";
import { eq, and, like, or, desc } from "drizzle-orm";
import { createRouter, authedQuery, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { boxes, albums } from "@db/schema";
import crypto from "crypto";

export const albumRouter = createRouter({
  listByBox: authedQuery
    .input(z.object({ boxId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = getDb();
      // Verify box ownership
      const [box] = await db
        .select()
        .from(boxes)
        .where(and(eq(boxes.id, input.boxId), eq(boxes.userId, ctx.user.id)));
      if (!box) throw new Error("Box not found");

      return db
        .select()
        .from(albums)
        .where(eq(albums.boxId, input.boxId))
        .orderBy(desc(albums.createdAt));
    }),

  create: authedQuery
    .input(
      z.object({
        boxId: z.number(),
        design: z.number().min(1).max(99),
        title: z.string().min(1).max(255),
        designVariant: z.string().max(10).optional(),
        color: z.string().max(20).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      // Verify box ownership
      const [box] = await db
        .select()
        .from(boxes)
        .where(and(eq(boxes.id, input.boxId), eq(boxes.userId, ctx.user.id)));
      if (!box) throw new Error("Box not found");

      const [album] = await db.insert(albums).values({
        boxId: input.boxId,
        design: input.design,
        title: input.title,
        designVariant: input.designVariant ?? "A",
        color: input.color ?? "black",
      });
      return { id: Number(album.insertId) };
    }),

  update: authedQuery
    .input(
      z.object({
        id: z.number(),
        title: z.string().min(1).max(255).optional(),
        design: z.number().min(1).max(99).optional(),
        tags: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const { id, ...data } = input;

      // Verify ownership through box
      const [album] = await db.select().from(albums).where(eq(albums.id, id));
      if (!album) throw new Error("Album not found");

      const [box] = await db
        .select()
        .from(boxes)
        .where(and(eq(boxes.id, album.boxId), eq(boxes.userId, ctx.user.id)));
      if (!box) throw new Error("Unauthorized");

      await db.update(albums).set(data).where(eq(albums.id, id));
      return { success: true };
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const [album] = await db
        .select()
        .from(albums)
        .where(eq(albums.id, input.id));
      if (!album) throw new Error("Album not found");

      const [box] = await db
        .select()
        .from(boxes)
        .where(and(eq(boxes.id, album.boxId), eq(boxes.userId, ctx.user.id)));
      if (!box) throw new Error("Unauthorized");

      await db.delete(albums).where(eq(albums.id, input.id));
      return { success: true };
    }),

  search: authedQuery
    .input(z.object({ query: z.string() }))
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const userBoxes = await db
        .select()
        .from(boxes)
        .where(eq(boxes.userId, ctx.user.id));
      const boxIds = userBoxes.map((b) => b.id);
      if (boxIds.length === 0) return [];

      const results = [];
      for (const boxId of boxIds) {
        const boxAlbums = await db
          .select()
          .from(albums)
          .where(
            and(
              eq(albums.boxId, boxId),
              or(
                like(albums.title, `%${input.query}%`),
                like(albums.tags, `%${input.query}%`),
              ),
            ),
          )
          .orderBy(desc(albums.createdAt));
        results.push(...boxAlbums);
      }
      return results;
    }),

  enableShare: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const [album] = await db
        .select()
        .from(albums)
        .where(eq(albums.id, input.id));
      if (!album) throw new Error("Album not found");

      const [box] = await db
        .select()
        .from(boxes)
        .where(and(eq(boxes.id, album.boxId), eq(boxes.userId, ctx.user.id)));
      if (!box) throw new Error("Unauthorized");

      const slug = crypto.randomBytes(16).toString("hex");
      await db
        .update(albums)
        .set({ shareSlug: slug, isShared: 1 })
        .where(eq(albums.id, input.id));
      return { slug };
    }),

  disableShare: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const [album] = await db
        .select()
        .from(albums)
        .where(eq(albums.id, input.id));
      if (!album) throw new Error("Album not found");

      const [box] = await db
        .select()
        .from(boxes)
        .where(and(eq(boxes.id, album.boxId), eq(boxes.userId, ctx.user.id)));
      if (!box) throw new Error("Unauthorized");

      await db
        .update(albums)
        .set({ isShared: 0 })
        .where(eq(albums.id, input.id));
      return { success: true };
    }),

  // ── Public share (no auth required) ──
  getByShareSlug: publicQuery
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [album] = await db
        .select()
        .from(albums)
        .where(eq(albums.shareSlug, input.slug));
      if (!album || album.isShared !== 1) throw new Error("Not found");
      return album;
    }),
});
