# Tinselbound

A Christmas card that opens like a present. The creator adds three moments, up to three songs, a letter,
more photos and three wishes, then sends a private link. The recipient opens it in any phone browser.

It is a separate app from Complement, which lives in the root of this repository.

## Run it

```bash
cd tinselbound
npm install
npm run dev     # http://localhost:3000
```

With no settings, cards and photos are saved to `tinselbound/.data` on your computer.
`/create?for=Nupur&from=Purva` starts a card with both names filled in, and `/demo` is the sample.

## Put it online

1. Run `supabase/migrations/20261224000000_init.sql` in a Supabase project of its own.
2. Import the repository in Vercel and set **Root Directory** to `tinselbound`.
3. Add `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (Supabase, Project Settings, API Keys).

No secret key is needed.

## How access works

- Tables are closed. The app only calls database functions, which check the card's edit key (stored as a hash) or its public token.
- A link works only after the creator presses **Create the link**. The token is random and the page is marked noindex.
- Photos are resized on the phone, which drops their location data. The server checks the real file type and a 4 MB limit.
- Photo addresses are random but public: anyone who has the exact address can open that photo. The bucket can't be listed.
- There are no accounts yet. The private edit link is the only way back to a card from another browser.

## Checks

```bash
npm test && npm run typecheck && npm run lint
```

`tests/schema.sql` checks the database rules. On an empty Postgres, run `tests/supabase-stub.sql`, the migration, then that file.

## Not built yet

Accounts, a dashboard of all your cards, link preview images and analytics. Payment was dropped because cards are free.
