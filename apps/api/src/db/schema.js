import {
  boolean,
  foreignKey,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    userId: uuid("userId").defaultRandom().primaryKey().notNull(),
    name: text("name").notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    password: text("password"),
    provider: text("provider").default("credentials").notNull(),
    avatarUrl: text("avatar_url"),
    isEmailVerified: boolean("is_email_verified").default(false).notNull(),
    verificationToken: text("verification_token"),
    verificationExpires: timestamp("verification_expires", { mode: "string" }),
  },
  (table) => [unique("users_email_unique").on(table.email)]
);

export const pendingSignups = pgTable(
  "pending_signups",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    name: text("name").notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    verificationToken: text("verification_token").notNull(),
    verificationExpires: timestamp("verification_expires", { mode: "string" }).notNull(),
  },
  (table) => [
    unique("pending_signups_email_unique").on(table.email),
    unique("pending_signups_token_unique").on(table.verificationToken),
  ]
);

export const problems = pgTable(
  "problems",
  {
    problemId: uuid("problemId").defaultRandom().primaryKey().notNull(),
    title: text("title").notNull(),
    url: text("url").notNull(),
    status: text("status").default("To be verified !!"),
    company: text("company").array(),
    comment: text("comment").default("n/a"),
    userid: uuid("userid").notNull(),
    platform: text("platform").notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userid],
      foreignColumns: [users.userId],
      name: "problems_userid_users_userId_fk",
    }),
  ]
);

export const bookmarks = pgTable(
  "bookmarks",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    userid: uuid("userid").notNull(),
    contentType: text("content_type").notNull(),
    contentId: text("content_id").notNull(),
    createdAt: timestamp("created_at", { mode: "string" }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("user_content_bookmark_idx").using(
      "btree",
      table.userid.asc().nullsLast().op("text_ops"),
      table.contentType.asc().nullsLast().op("text_ops"),
      table.contentId.asc().nullsLast().op("text_ops")
    ),
    foreignKey({
      columns: [table.userid],
      foreignColumns: [users.userId],
      name: "bookmarks_userid_users_userId_fk",
    }).onDelete("cascade"),
  ]
);

export const progress = pgTable(
  "progress",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    userid: uuid("userid").notNull(),
    contentType: text("content_type").notNull(),
    contentId: text("content_id").notNull(),
    status: text("status").notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("user_content_progress_idx").using(
      "btree",
      table.userid.asc().nullsLast().op("text_ops"),
      table.contentType.asc().nullsLast().op("text_ops"),
      table.contentId.asc().nullsLast().op("text_ops")
    ),
    foreignKey({
      columns: [table.userid],
      foreignColumns: [users.userId],
      name: "progress_userid_users_userId_fk",
    }).onDelete("cascade"),
  ]
);
