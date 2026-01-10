import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Create a new user
export const createUser = mutation({
  args: {
    email: v.string(),
    role: v.union(v.literal("organizer"), v.literal("bettor")),
  },
  handler: async (ctx, args) => {
    // Check if user already exists
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existing) {
      return existing._id;
    }

    const userId = await ctx.db.insert("users", {
      email: args.email,
      role: args.role,
      createdAt: Date.now(),
    });

    return userId;
  },
});

// Get user by email
export const getUserByEmail = query({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    return user;
  },
});

// Create a new event
export const createEvent = mutation({
  args: {
    organizerId: v.id("users"),
    name: v.string(),
    description: v.string(),
    date: v.number(),
    code: v.string(),
    rakePercent: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Check if code is unique
    const existing = await ctx.db
      .query("events")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .first();

    if (existing) {
      throw new Error("Event code already exists");
    }

    const eventId = await ctx.db.insert("events", {
      organizerId: args.organizerId,
      name: args.name,
      description: args.description,
      date: args.date,
      code: args.code,
      rakePercent: args.rakePercent ?? 10,
      totalPot: 0,
      status: "open",
      createdAt: Date.now(),
    });

    return eventId;
  },
});

// Get event by code
export const getEventByCode = query({
  args: {
    code: v.string(),
  },
  handler: async (ctx, args) => {
    const event = await ctx.db
      .query("events")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .first();

    if (!event) {
      return null;
    }

    // Get teams for this event
    const teams = await ctx.db
      .query("teams")
      .withIndex("by_event", (q) => q.eq("eventId", event._id))
      .collect();

    return {
      ...event,
      teams,
    };
  },
});

// Get events by organizer
export const getEventsByOrganizer = query({
  args: {
    organizerId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const events = await ctx.db
      .query("events")
      .withIndex("by_organizer", (q) => q.eq("organizerId", args.organizerId))
      .collect();

    return events;
  },
});

// Create a new team
export const createTeam = mutation({
  args: {
    eventId: v.id("events"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const teamId = await ctx.db.insert("teams", {
      eventId: args.eventId,
      name: args.name,
      betCount: 0,
      betTotal: 0,
    });

    return teamId;
  },
});

// Get teams for an event
export const getTeamsByEvent = query({
  args: {
    eventId: v.id("events"),
  },
  handler: async (ctx, args) => {
    const teams = await ctx.db
      .query("teams")
      .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
      .collect();

    return teams;
  },
});

// Create a new bet
export const createBet = mutation({
  args: {
    userId: v.id("users"),
    eventId: v.id("events"),
    teamId: v.id("teams"),
    amount: v.number(),
    stripePaymentId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Create the bet
    const betId = await ctx.db.insert("bets", {
      userId: args.userId,
      eventId: args.eventId,
      teamId: args.teamId,
      amount: args.amount,
      status: args.stripePaymentId ? "paid" : "pending",
      stripePaymentId: args.stripePaymentId,
      createdAt: Date.now(),
    });

    // Update team bet count and total
    const team = await ctx.db.get(args.teamId);
    if (team) {
      await ctx.db.patch(args.teamId, {
        betCount: team.betCount + 1,
        betTotal: team.betTotal + args.amount,
      });
    }

    // Update event total pot
    const event = await ctx.db.get(args.eventId);
    if (event) {
      await ctx.db.patch(args.eventId, {
        totalPot: event.totalPot + args.amount,
      });
    }

    return betId;
  },
});

// Get bets by user
export const getBetsByUser = query({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const bets = await ctx.db
      .query("bets")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    return bets;
  },
});

// Get bets by event
export const getBetsByEvent = query({
  args: {
    eventId: v.id("events"),
  },
  handler: async (ctx, args) => {
    const bets = await ctx.db
      .query("bets")
      .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
      .collect();

    return bets;
  },
});

// Pick winner for an event
export const pickWinner = mutation({
  args: {
    eventId: v.id("events"),
    winnerTeamId: v.id("teams"),
  },
  handler: async (ctx, args) => {
    // Update event status and winner
    await ctx.db.patch(args.eventId, {
      status: "winner_picked",
      winnerTeamId: args.winnerTeamId,
    });

    // Update all bets for this event
    const bets = await ctx.db
      .query("bets")
      .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
      .collect();

    for (const bet of bets) {
      const newStatus = bet.teamId === args.winnerTeamId ? "won" : "lost";
      await ctx.db.patch(bet._id, {
        status: newStatus,
      });
    }

    return true;
  },
});
