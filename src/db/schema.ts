import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const skdCategory = pgEnum("skd_category", ["TWK", "TIU", "TKP"]);
export const userRole = pgEnum("user_role", ["user", "admin"]);
export const xpSource = pgEnum("xp_source", [
  "lesson",
  "tryout",
  "streak_bonus",
  "practice",
]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  // nullable: pengguna Google-only tidak punya kata sandi
  passwordHash: text("password_hash"),
  displayName: text("display_name").notNull(),
  role: userRole("role").notNull().default("user"),
  // Hati (gratis): efektif = LEAST(1, hearts + interval regen sejak heartsUpdatedAt)
  hearts: integer("hearts").notNull().default(3),
  heartsUpdatedAt: timestamp("hearts_updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  // Premium aktif selama premiumUntil > now; null = belum pernah premium
  premiumUntil: timestamp("premium_until", { withTimezone: true }),
  // Kedaluwarsa langganan toko (RevenueCat). DISET, bukan diakumulasi.
  // Premium efektif = MAX(premiumUntil, iapPremiumUntil) — lihat premium.ts
  iapPremiumUntil: timestamp("iap_premium_until", { withTimezone: true }),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  // tanggal kalender WIB (YYYY-MM-DD) aktivitas ber-XP terakhir
  lastActivityDate: date("last_activity_date"),
  // tanggal WIB terakhir streak freeze dipakai (premium, maks 1×/pekan)
  lastFreezeAt: date("last_freeze_at"),
  // nomor WhatsApp (format bebas, wajib saat daftar)
  whatsappNumber: text("whatsapp_number"),
  // afiliasi yang mereferensikan pengguna ini (diisi saat daftar via ?ref=CODE)
  referredByAffiliateId: uuid("referred_by_affiliate_id"),
  // waktu email diverifikasi; null = belum. Diabaikan bila RESEND_API_KEY kosong
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  // Google OAuth: sub (identitas stabil) & email dari Google; null = belum terhubung
  googleId: text("google_id").unique(),
  googleEmail: text("google_email"),
  // terakhir kali pengguna terlihat aktif (diperbarui lazy dari app layout)
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
  // Akun dianonimkan lewat DELETE /api/v1/me; login harus menolaknya
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  // 'web' | 'mobile' — nullable untuk baris lama; dipakai untuk "keluar dari
  // semua perangkat" dan pemisahan sesi per platform
  client: text("client"),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
});

// Token verifikasi email — id = sha256(token mentah), sekali pakai
export const emailVerificationTokens = pgTable(
  "email_verification_tokens",
  {
    id: text("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("email_verif_user_idx").on(t.userId)],
);

// ---------- Konten (di-seed, jarang berubah) ----------

export const units = pgTable("units", {
  id: uuid("id").primaryKey().defaultRandom(),
  category: skdCategory("category").notNull(),
  // slug topik — kunci upsert idempoten
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  orderIndex: integer("order_index").notNull(),
});

export const lessons = pgTable(
  "lessons",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    unitId: uuid("unit_id")
      .notNull()
      .references(() => units.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    orderIndex: integer("order_index").notNull(),
  },
  (t) => [unique().on(t.unitId, t.orderIndex)],
);

export const questions = pgTable("questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  // kunci upsert idempoten, mis. "twk-pancasila-001"
  code: text("code").notNull().unique(),
  category: skdCategory("category").notNull(),
  topic: text("topic").notNull(),
  prompt: text("prompt").notNull(),
  explanation: text("explanation").notNull(),
});

export const questionOptions = pgTable(
  "question_options",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    label: text("label").notNull(), // A–E
    content: text("content").notNull(),
    // MCQ: terisi; TKP: null
    isCorrect: boolean("is_correct"),
    // TKP: 1–5; MCQ: null
    weight: smallint("weight"),
  },
  (t) => [unique().on(t.questionId, t.label)],
);

export const lessonQuestions = pgTable(
  "lesson_questions",
  {
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    orderIndex: integer("order_index").notNull(),
  },
  (t) => [primaryKey({ columns: [t.lessonId, t.questionId] })],
);

// ---------- Progres pengguna ----------

export const paymentStatus = pgEnum("payment_status", [
  "pending",
  "approved",
  "rejected",
]);
export const paketPremium = pgEnum("paket_premium", ["bulanan", "tahunan"]);

// Pembayaran QRIS manual — diverifikasi admin
export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  paket: paketPremium("paket").notNull(),
  amount: integer("amount").notNull(),
  // Kode unik 3 digit (100–999) ditambahkan ke nominal transfer untuk verifikasi cepat
  kodeUnik: smallint("kode_unik").notNull().default(0),
  status: paymentStatus("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  verifiedBy: uuid("verified_by").references(() => users.id, {
    onDelete: "set null",
  }),
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
});

export const bulkOrders = pgTable("bulk_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  buyerUserId: uuid("buyer_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  subtotal: integer("subtotal").notNull(),
  discountPercent: smallint("discount_percent").notNull().default(0),
  amount: integer("amount").notNull(),
  kodeUnik: smallint("kode_unik").notNull().default(0),
  status: paymentStatus("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  verifiedBy: uuid("verified_by").references(() => users.id, { onDelete: "set null" }),
});

export const bulkOrderItems = pgTable(
  "bulk_order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => bulkOrders.id, { onDelete: "cascade" }),
    recipientEmail: text("recipient_email").notNull(),
    paket: paketPremium("paket").notNull(),
    amount: integer("amount").notNull(),
    isSelf: boolean("is_self").notNull().default(false),
  },
  (t) => [index("bulk_order_items_order_idx").on(t.orderId)],
);

export const pendingPremiumGrants = pgTable("pending_premium_grants", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull(),
  hari: integer("hari").notNull(),
  orderItemId: uuid("order_item_id").references(() => bulkOrderItems.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  claimedAt: timestamp("claimed_at", { withTimezone: true }),
  claimedByUserId: uuid("claimed_by_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
});

// Soal yang baru saja salah dijawab — bahan Latihan Kesalahan
export const mistakes = pgTable(
  "mistakes",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    missedAt: timestamp("missed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.questionId] })],
);

export const tryoutAttempts = pgTable("tryout_attempts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  startedAt: timestamp("started_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  // otoritatif server: startedAt + 100 menit; timer klien hanya kosmetik
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  scoreTwk: smallint("score_twk"),
  scoreTiu: smallint("score_tiu"),
  scoreTkp: smallint("score_tkp"),
  scoreTotal: smallint("score_total"),
  passed: boolean("passed"),
});

// Snapshot 110 soal yang diundi — percobaan dapat direview kapan pun
export const tryoutQuestions = pgTable(
  "tryout_questions",
  {
    attemptId: uuid("attempt_id")
      .notNull()
      .references(() => tryoutAttempts.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    orderIndex: integer("order_index").notNull(),
  },
  (t) => [primaryKey({ columns: [t.attemptId, t.questionId] })],
);

export const tryoutAnswers = pgTable(
  "tryout_answers",
  {
    attemptId: uuid("attempt_id")
      .notNull()
      .references(() => tryoutAttempts.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    selectedOptionId: uuid("selected_option_id")
      .notNull()
      .references(() => questionOptions.id, { onDelete: "cascade" }),
    answeredAt: timestamp("answered_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.attemptId, t.questionId] })],
);

export const xpEvents = pgTable(
  "xp_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: smallint("amount").notNull(),
    source: xpSource("source").notNull(),
    refId: uuid("ref_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("xp_events_user_created_idx").on(t.userId, t.createdAt),
    index("xp_events_created_idx").on(t.createdAt),
  ],
);

// ---------- Paket grup / instansi ----------

// Kode lisensi grup — premium massal untuk bimbel/instansi
export const groupLicenses = pgTable("group_licenses", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  slots: integer("slots").notNull().default(1),
  used: integer("used").notNull().default(0),
  validUntil: timestamp("valid_until", { withTimezone: true }).notNull(),
  notes: text("notes"),
  createdBy: uuid("created_by")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ---------- Afiliasi / reseller ----------

export const affiliates = pgTable("affiliates", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  // kode unik 8 karakter untuk link referral, mis. "A3F2C100"
  code: varchar("code", { length: 10 }).notNull().unique(),
  // komisi per penjualan, mis. 0.20 = 20%
  rate: numeric("rate", { precision: 5, scale: 4 }).notNull().default("0.20"),
  totalEarned: integer("total_earned").notNull().default(0),
  totalWithdrawn: integer("total_withdrawn").notNull().default(0),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const affiliateCommissions = pgTable(
  "affiliate_commissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    affiliateId: uuid("affiliate_id")
      .notNull()
      .references(() => affiliates.id, { onDelete: "cascade" }),
    paymentId: uuid("payment_id").references(() => payments.id, {
      onDelete: "set null",
    }),
    amount: integer("amount").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("affiliate_commissions_idx").on(t.affiliateId, t.createdAt),
  ],
);

export const affiliateWithdrawals = pgTable("affiliate_withdrawals", {
  id: uuid("id").primaryKey().defaultRandom(),
  affiliateId: uuid("affiliate_id")
    .notNull()
    .references(() => affiliates.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  bankName: text("bank_name").notNull(),
  accountNumber: text("account_number").notNull(),
  accountName: text("account_name").notNull(),
  status: text("status").notNull().default("pending"),
  processedAt: timestamp("processed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ---------- Web push subscriptions ----------

export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull().unique(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("push_sub_user_idx").on(t.userId)],
);

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    completedAt: timestamp("completed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    // akurasi percobaan pertama (0–100) terbaik sepanjang masa
    bestScore: smallint("best_score").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })],
);

// Setiap peristiwa webhook RevenueCat disimpan sebelum diproses.
// Primary key = event.id dari RevenueCat → idempotensi terhadap retry.
export const revenuecatEvents = pgTable("revenuecat_events", {
  id: text("id").primaryKey(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  type: text("type").notNull(),
  payload: jsonb("payload").notNull(),
  receivedAt: timestamp("received_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// Token push Expo untuk aplikasi seluler. Tidak bisa memakai
// push_subscriptions: itu menyimpan langganan Web Push (endpoint + p256dh +
// auth), sedangkan token Expo hanya satu string buram.
export const pushDevices = pgTable(
  "push_devices",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expoToken: text("expo_token").notNull().unique(),
    platform: text("platform").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("push_devices_user_id_idx").on(t.userId)],
);
