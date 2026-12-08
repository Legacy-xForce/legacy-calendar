-- Store the PayPal.Me / Revolut.Me handle instead of a full profile URL.
-- Existing rows may hold `https://paypal.me/<handle>` or `revolut.me/<handle>`
-- (sometimes with a trailing amount), so keep only the first path segment.
ALTER TABLE "User" RENAME COLUMN "paypalLink" TO "paypalUsername";
ALTER TABLE "User" RENAME COLUMN "revolutLink" TO "revolutUsername";

UPDATE "User"
SET "paypalUsername" = NULLIF(
    btrim(
        regexp_replace(
            regexp_replace("paypalUsername", '^(https?://)?(www\.)?paypal\.me(/|[?#]|$)', '', 'i'),
            '[/?#].*$',
            ''
        )
    ),
    ''
)
WHERE "paypalUsername" IS NOT NULL;

UPDATE "User"
SET "revolutUsername" = NULLIF(
    btrim(
        regexp_replace(
            regexp_replace("revolutUsername", '^(https?://)?(www\.)?revolut\.me(/|[?#]|$)', '', 'i'),
            '[/?#].*$',
            ''
        )
    ),
    ''
)
WHERE "revolutUsername" IS NOT NULL;
