## MongoDB Flexible Document DB — User Profiles

This project demonstrates a NoSQL Document Database (MongoDB) with a flexible schema using a User Profiles application. It includes:

- Database setup and configuration
- Data model design demonstrating flexible schema (NoSQL advantage)
- CRUD API for profiles
- Seed script and curl examples

### 1) Database Setup and Configuration 

- Tech: Node.js, Express, MongoDB Node driver.
- Environment variables:
  - `MONGODB_URI` (default `mongodb://localhost:27017`)
  - `MONGODB_DB` (default `flexible_profiles_db`)
  - `PORT` (default `3000`)

MongoDB connection (must choose one):

- Run MongoDB locally (recommended for quick start):

  - macOS (Homebrew):

    ```bash
    brew services start mongodb-community
    ```

  - Docker:

    ```bash
    docker run -d --name mongo -p 27017:27017 mongo:7
    ```

- OR use a remote connection string (e.g., MongoDB Atlas):

  - Set `MONGODB_URI` to your connection string (example):

    ```bash
    export MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net"
    export MONGODB_DB=flexible_profiles_db
    ```

  - On Windows PowerShell:

    ```powershell
    $env:MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net"
    $env:MONGODB_DB="flexible_profiles_db"
    ```

Install dependencies and run:

```bash
npm install
npm run seed
npm run start
```

Health check:

```bash
curl http://localhost:3000/health
```

The app automatically creates the `profiles` collection with a JSON Schema validator and indexes.

### 2) Data Model Design 

Collection: `profiles`

- Required: `name`
- Optional: `email` (unique), `profileType` in [`student`, `creator`, `developer`]
- Flexible nested fields:
  - `preferences`: object with arbitrary keys (e.g., `theme`, `tags`, `notifications`, `editor`, `newsletter`)
  - `socialLinks`: array of `{ platform, url, ... }`
  - `details`: polymorphic subdocument, varies by `profileType` (e.g., `gpa`/`major` for students; `channelName`/`niches` for creators; `primaryLanguage`/`yearsExperience`/`techStack` for developers)
- Additional arbitrary fields allowed: e.g., `badges`, `location`, etc.

Indexes:

- `email` unique (sparse)
- `name`
- `preferences.tags`

Validation (moderate) is defined in `$jsonSchema` in `src/services/db.js`, while allowing `additionalProperties: true` to preserve flexibility — a core NoSQL benefit.

### 3) CRUD Operations Implementation 

Base URL: `http://localhost:3000/api/profiles`

- Create:

```bash
curl -X POST http://localhost:4000/api/profiles \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Zara Example",
    "email": "zara@example.com",
    "profileType": "student",
    "details": { "gpa": 3.6, "major": "Mathematics" },
    "preferences": { "theme": "dark", "tags": ["math", "ml"] },
    "socialLinks": [{ "platform": "linkedin", "url": "https://linkedin.com/in/zara" }],
    "extraField": { "anything": "goes" }
  }'
```

- Read (list with filters):

```bash
curl 'http://localhost:4000/api/profiles?name=ar&profileType=student&tag=ml&limit=10'
```

- Read (by id):

```bash
curl http://localhost:4000/api/profiles/<id>
```

- Update (partial):

```bash
curl -X PATCH http://localhost:4000/api/profiles/<id> \
  -H 'Content-Type: application/json' \
  -d '{ "preferences": { "newsletter": { "weekly": true } } }'
```

- Replace (full):

```bash
curl -X PUT http://localhost:3000/api/profiles/<id> \
  -H 'Content-Type: application/json' \
  -d '{ "name": "New Name", "preferences": { "tags": ["updated"] } }'
```

- Delete:

```bash
curl -X DELETE http://localhost:3000/api/profiles/<id>
```

### 4) Report and Demonstration of NoSQL Feature (5 marks)

**NoSQL advantage demonstrated: Flexible schema in a document database.**

- Documents in `profiles` can adapt to different `profileType`s with different `details` shapes.
- `preferences` and `socialLinks` are open-ended structures to accommodate evolving requirements without migrations.
- Collection validator uses `$jsonSchema` with `additionalProperties: true` and `oneOf` to provide guardrails while keeping flexibility.
- Seed data (`npm run seed`) inserts varied documents showing polymorphism and extra fields like `badges` and `location` that would require migrations in rigid relational models.

### Project Structure

```text
src/
  server.js           # Express app and routes wiring
  seed.js             # Seed script inserting demo data
  routes/
    profiles.js       # CRUD for profiles
  services/
    db.js             # Mongo connection and collection setup with validator
package.json          # Scripts and dependencies
```

### Notes

- If you want to customize DB name or port, set `MONGODB_DB` and `PORT` in your shell or a local `.env` file.
- You must either run MongoDB locally (service or Docker) or provide a remote connection string via `MONGODB_URI` (e.g., Atlas). The app will use `MONGODB_URI` if provided; otherwise it defaults to `mongodb://localhost:27017`.

