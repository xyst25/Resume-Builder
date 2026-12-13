# Running ResumeAI

You need Node 22+, a free PostgreSQL database (Neon or Supabase) and a free Gemini key.

## Keys
- Gemini: https://aistudio.google.com/apikey
- Groq (optional backup): https://console.groq.com/keys

## Local
    cd resume-builder-backend/resume-builder-backend
    cp .env.example .env      # set DATABASE_URL, JWT_SECRET, OPENAI_API_KEY (the Gemini key)
    npm install
    npm run db:init
    npm run dev

In a second terminal:

    cd ai-resume-builder
    npm install
    npm run dev               # open http://localhost:5173

Hosted databases usually need `DATABASE_SSL=true`.

## Deploy (one server, for example a Render web service)
- Build: `cd ai-resume-builder && npm ci && npm run build && cd ../resume-builder-backend/resume-builder-backend && npm ci && npm run db:init`
- Start: `cd resume-builder-backend/resume-builder-backend && npm start`
- Environment: everything in `.env.example`, with `NODE_ENV=production` and `CLIENT_URL` set to your site address.
  Production mode matters: in development mode the password-reset API returns the reset token to anyone.

## Limits
- Gemini's free tier uses submitted text to improve Google's products. Tell your users, or move to a paid key.
- Not built yet: password-reset emails, PDF import screen, multiple resumes per user, version history screen.
