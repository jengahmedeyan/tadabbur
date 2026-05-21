-- CreateTable
CREATE TABLE "WeeklyChallenge" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "verseKey" TEXT NOT NULL,
    "weekStart" DATETIME NOT NULL,
    "weekEnd" DATETIME NOT NULL,
    "theme" TEXT NOT NULL,
    "dayPrompts" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Reflection" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "verseKey" TEXT NOT NULL,
    "surahNumber" INTEGER,
    "verseNumber" INTEGER,
    "verseText" TEXT NOT NULL,
    "translation" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "userText" TEXT NOT NULL,
    "inputMethod" TEXT NOT NULL DEFAULT 'text',
    "aiDeepening" TEXT NOT NULL,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "isChallengeWeek" BOOLEAN NOT NULL DEFAULT false,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Reflection_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Reflection" ("aiDeepening", "createdAt", "id", "isPublic", "likes", "prompt", "translation", "userId", "userText", "verseKey", "verseText") SELECT "aiDeepening", "createdAt", "id", "isPublic", "likes", "prompt", "translation", "userId", "userText", "verseKey", "verseText" FROM "Reflection";
DROP TABLE "Reflection";
ALTER TABLE "new_Reflection" RENAME TO "Reflection";
CREATE INDEX "Reflection_verseKey_idx" ON "Reflection"("verseKey");
CREATE INDEX "Reflection_userId_idx" ON "Reflection"("userId");
CREATE INDEX "Reflection_isChallengeWeek_idx" ON "Reflection"("isChallengeWeek");
CREATE TABLE "new_Streak" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "currentStreak" INTEGER NOT NULL DEFAULT 0,
    "longestStreak" INTEGER NOT NULL DEFAULT 0,
    "mercyDaysUsed" INTEGER NOT NULL DEFAULT 0,
    "lastActivity" DATETIME,
    "lastMercyDay" DATETIME,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Streak_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Streak" ("currentStreak", "id", "lastActivity", "longestStreak", "updatedAt", "userId") SELECT "currentStreak", "id", "lastActivity", "longestStreak", "updatedAt", "userId" FROM "Streak";
DROP TABLE "Streak";
ALTER TABLE "new_Streak" RENAME TO "Streak";
CREATE UNIQUE INDEX "Streak_userId_key" ON "Streak"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "WeeklyChallenge_weekStart_idx" ON "WeeklyChallenge"("weekStart");
