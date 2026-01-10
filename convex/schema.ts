import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    email: v.string(),
    role: v.union(v.literal("organizer"), v.literal("bettor")),
    stripeCustomerId: v.optional(v.string()),
    stripeConnectId: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_email", ["email"]),

  events: defineTable({
    organizerId: v.id("users"),
    name: v.string(),
    description: v.string(),
    date: v.number(),
    code: v.string(),
    rakePercent: v.number(),
    totalPot: v.number(),
    status: v.union(
      v.literal("open"),
      v.literal("closed"),
      v.literal("winner_picked")
    ),
    winnerTeamId: v.optional(v.id("teams")),
    createdAt: v.number(),
  })
    .index("by_code", ["code"])
    .index("by_organizer", ["organizerId"])
    .index("by_status", ["status"]),

  teams: defineTable({
    eventId: v.id("events"),
    name: v.string(),
    betCount: v.number(),
    betTotal: v.number(),
  })
    .index("by_event", ["eventId"]),

  bets: defineTable({
    userId: v.id("users"),
    eventId: v.id("events"),
    teamId: v.id("teams"),
    amount: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("won"),
      v.literal("lost"),
      v.literal("refunded")
    ),
    stripePaymentId: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_event", ["eventId"])
    .index("by_team", ["teamId"])
    .index("by_status", ["status"]),
});
