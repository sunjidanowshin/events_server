# CommunityCare Server

Express API for the CommunityCare social development events platform.
The event APIs are ready. Auth and other routes can be added later.

## Folder structure

```
events_server/
  config/db.js          # cached MongoDB connection
  middleware/
    auth.js             # JWT verify middleware
    errorHandler.js     # 404 and error responses
  routes/
    index.js            # GET /
    events.js           # event routes
    myEvents.js         # my events and joined events
  utils/event.js        # event validation helpers
  app.js                # express app and CORS setup
  index.js              # local server start
  vercel.json           # sets the Express framework preset
```

## Run locally

You need Node.js 20.19 or newer.

```bash
npm install
copy .env.example .env
npm run dev
```

For Mac or Linux use `cp .env.example .env` instead of `copy`.

The server runs on `http://localhost:5000` by default.
Test it with:

```bash
curl http://localhost:5000/
```

Expected response:

```json
{ "message": "Server is running" }
```

## API

Private routes need this header:

```
Authorization: Bearer <token>
```

The token is signed with `JWT_SECRET` using HS256 and must have
`{ email, name }` in the payload.

| Method | Route | Access | Notes |
| --- | --- | --- | --- |
| GET | `/` | Public | Health check |
| GET | `/events/upcoming` | Public | Future events, sorted by date. Supports `?limit=6`, `?search=title`, `?type=Cleanup` |
| GET | `/events/:id` | Public | Single event details |
| POST | `/events` | Private | Create an event. `createdBy` comes from the token |
| GET | `/my-events` | Private | Events created by the logged-in user |
| PUT | `/events/:id` | Private | Update own event only |
| DELETE | `/events/:id` | Private | Delete own event and its joined records |
| POST | `/events/:id/join` | Private | Join an event. Duplicate join returns 409 |
| GET | `/joined-events` | Private | Joined events, sorted by event date |

Event types: `Cleanup`, `Plantation`, `Donation`, `Distribution`, `Awareness`,
`Health Camp`, `Other`.

Errors always come back as `{ "message": "..." }`.

## Environment variables

| Name | Example | Where to get it |
| --- | --- | --- |
| `PORT` | `5000` | Only used locally. Vercel sets its own port, so you can leave it. |
| `MONGODB_URI` | `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority` | MongoDB Atlas -> Database -> Connect -> Drivers -> Node.js. Copy the string, replace `<password>` with your database user password, and put your database name before the `?` (for example `/communitycare?retryWrites=true`). |
| `DB_NAME` | `communitycare` | Pick any name. Use the same name you put in `MONGODB_URI`. |
| `JWT_SECRET` | a long random string | Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Never share it. |
| `CLIENT_URL` | `https://communitycare-client.vercel.app` | The live URL of your client after you deploy it. No trailing slash. `http://localhost:3000` is always allowed as well. |

If your MongoDB password has special characters, URL encode them
(for example `@` becomes `%40`).

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) and click **Add New -> Project**.
3. Import your GitHub repository.
4. If the repo has both client and server folders, set **Root Directory** to
   `events_server`. If the server is the repo root, leave it as `./`.
5. Set **Framework Preset** to **Express**. Vercel usually detects it by itself,
   and `vercel.json` also sets it.
6. Leave **Build Command** and **Output Directory** empty. Vercel runs
   `npm install` by itself.
7. Open **Environment Variables** and add these for Production, Preview and
   Development:
   - `MONGODB_URI`
   - `DB_NAME`
   - `JWT_SECRET`
   - `CLIENT_URL`
8. Click **Deploy**.
9. Open `https://your-project.vercel.app/`. You should see
   `{ "message": "Server is running" }`.
10. After the client is deployed, update `CLIENT_URL` with the client URL and
    redeploy. Environment variable changes only apply after a new deployment.

## MongoDB Atlas network access

In MongoDB Atlas go to **Network Access -> Add IP Address -> Allow Access from
Anywhere** and save `0.0.0.0/0`. Vercel functions do not have fixed IPs, so
without this the deployed server cannot reach the database.

## Notes

- `app.js` exports the Express app. Vercel finds it automatically and sends
  every request to it.
- `index.js` only calls `app.listen` when the app is not running on Vercel.
- `vercel.json` sets the Express framework preset.
- The MongoDB client is cached in a global variable so Vercel reuses the
  connection between requests.
