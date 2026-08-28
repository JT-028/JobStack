import { relations } from "drizzle-orm";
import {
  bigint,
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role").default("user"),
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  impersonatedBy: text("impersonated_by"),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  issuer: text("issuer").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

/** Better Auth durable rate-limit counters (cross-instance). */
export const rateLimit = pgTable("rateLimit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

export const jobStatusEnum = pgEnum("job_status", [
  "planning",
  "applied",
  "screening",
  "interviewing",
  "offer",
  "accepted",
  "rejected",
  "withdrawn",
  "ghosted",
]);

export const jobApplications = pgTable("job_applications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  company: text("company").notNull(),
  role: text("role").notNull(),
  jobUrl: text("job_url"),
  location: text("location"),
  salaryMin: integer("salary_min"),
  salaryMax: integer("salary_max"),
  currency: text("currency").default("AUD"),
  status: jobStatusEnum("status").notNull().default("planning"),
  appliedAt: timestamp("applied_at"),
  responseAt: timestamp("response_at"),
  notes: text("notes"),
  source: text("source"),
  priority: smallint("priority").default(2),
  isFavorite: boolean("is_favorite").default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  deletedAt: timestamp("deleted_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const jobTags = pgTable("job_tags", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  color: text("color").notNull().default("#e60023"),
});

export const jobApplicationTags = pgTable(
  "job_application_tags",
  {
    applicationId: uuid("application_id")
      .notNull()
      .references(() => jobApplications.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => jobTags.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.applicationId, t.tagId] })],
);

export const activityLog = pgTable("activity_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  applicationId: uuid("application_id")
    .notNull()
    .references(() => jobApplications.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  fromStatus: jobStatusEnum("from_status"),
  toStatus: jobStatusEnum("to_status").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** Per-user color theme prefs (built-in + up to 3 customs). */
export type ModePaletteRecord = {
  primary: string;
  accent: string;
  background: string;
  foreground: string;
};

/** Dual light/dark palettes. Legacy flat themes are normalized on read. */
export type CustomThemeRecord = {
  id: string;
  name: string;
  light: ModePaletteRecord;
  dark: ModePaletteRecord;
};

export const userAppearance = pgTable("user_appearance", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  activeThemeId: text("active_theme_id").notNull().default("default"),
  customThemes: jsonb("custom_themes")
    .$type<CustomThemeRecord[]>()
    .notNull()
    .default([]),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const userRelations = relations(user, ({ many, one }) => ({
  sessions: many(session),
  accounts: many(account),
  applications: many(jobApplications),
  tags: many(jobTags),
  appearance: one(userAppearance, {
    fields: [user.id],
    references: [userAppearance.userId],
  }),
}));

export const userAppearanceRelations = relations(userAppearance, ({ one }) => ({
  user: one(user, {
    fields: [userAppearance.userId],
    references: [user.id],
  }),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const jobApplicationsRelations = relations(
  jobApplications,
  ({ one, many }) => ({
    user: one(user, {
      fields: [jobApplications.userId],
      references: [user.id],
    }),
    tagLinks: many(jobApplicationTags),
    activity: many(activityLog),
  }),
);

export const jobTagsRelations = relations(jobTags, ({ one, many }) => ({
  user: one(user, { fields: [jobTags.userId], references: [user.id] }),
  applicationLinks: many(jobApplicationTags),
}));

export const jobApplicationTagsRelations = relations(
  jobApplicationTags,
  ({ one }) => ({
    application: one(jobApplications, {
      fields: [jobApplicationTags.applicationId],
      references: [jobApplications.id],
    }),
    tag: one(jobTags, {
      fields: [jobApplicationTags.tagId],
      references: [jobTags.id],
    }),
  }),
);

export const activityLogRelations = relations(activityLog, ({ one }) => ({
  application: one(jobApplications, {
    fields: [activityLog.applicationId],
    references: [jobApplications.id],
  }),
  user: one(user, { fields: [activityLog.userId], references: [user.id] }),
}));

export const users = user;
export const sessions = session;
export const accounts = account;
export const verificationTokens = verification;
