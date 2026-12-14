# Bookie - backend

Dit is de backend-API van Bookie. De applicatie is gebouwd met NestJS en
TypeScript. De API gebruikt PostgreSQL voor accounts, studenten en docenten en
MongoDB voor onder andere de literatuurcatalogus, leesprofielen en leeslijsten.
De bijbehorende frontend is een apart project en draait standaard op
`http://localhost:5173`.

## Benodigdheden

- Node.js 24 (dit is ook de versie die in de CI-workflow wordt gebruikt) en npm
- Een bereikbare PostgreSQL-database
- Een bereikbare MongoDB-database

## Lokaal installeren en starten

Clone de backendrepository vanaf GitHub en voer de commando's uit in de
projectmap:

```sh
npm ci
```

Maak vervolgens in de hoofdmap van dit project een lokaal `.env`-bestand aan.
Vul daarin de verbindingen en secrets in. Vervang de placeholders door je eigen
waarden:

```dotenv
# PostgreSQL voor accounts, studenten en docenten
POST_DATABASE_URL="postgresql://<gebruiker>:<wachtwoord>@<host>:5432/<database>?schema=public"

# MongoDB voor literatuur, leesprofielen en leeslijsten
MONGO_DATABASE_URL="mongodb://<gebruiker>:<wachtwoord>@<host>:27017/<database>"

# Geheim voor het ondertekenen van JWT-access-tokens
JWT_SECRET_KEY="<willekeurige-lokale-secret>"

# Alleen nodig om lokaal een beheeraccount aan te maken
ADMIN_USERNAME="<beheerder-gebruikersnaam>"
ADMIN_PASSWORD="<beheerder-wachtwoord>"

# Alleen nodig voor de frontend E2E-testmodus; gebruik aparte testdatabases
E2E_POST_DATABASE_URL="postgresql://<gebruiker>:<wachtwoord>@<host>:5432/TestPostLu1?schema=public"
E2E_MONGO_DATABASE_URL="mongodb://<gebruiker>:<wachtwoord>@<host>:27017/TestMongoLu1"
```

De waarden hierboven zijn voorbeelden, geen werkende credentials. Commit nooit
echte databasewachtwoorden, JWT-secrets of andere credentials. `.env` wordt door
`.gitignore` genegeerd. Gebruik voor echte gegevens uitsluitend de lokale
`.env`-file; zet geen secrets in frontendcode.

Maak de PostgreSQL-database uit `POST_DATABASE_URL` vooraf aan. Genereer daarna
de Prisma Client en pas de aanwezige migraties toe:

```sh
npx prisma generate --config ./prisma7.config.ts
npx prisma migrate deploy --config ./prisma7.config.ts
```

`migrate deploy` voert de migraties uit op de database waar
`POST_DATABASE_URL` naar verwijst. MongoDB maakt de benodigde collections aan
wanneer de applicatie daar gegevens in opslaat.

Start de API in een terminal:

```sh
npm run start:dev
```

De API is standaard bereikbaar op <http://localhost:3000>. De Swagger UI staat
op <http://localhost:3000/api> en de OpenAPI-specificatie op
<http://localhost:3000/api-json>. De frontend gebruikt die API.

## Eerste lokale gegevens

Een beheeraccount aanmaken is optioneel. Zet eerst `ADMIN_USERNAME` en
`ADMIN_PASSWORD` in `.env` en voer daarna uit:

```sh
npm run seed:admin
```

Dit script maakt het account aan of werkt het bestaande account met dezelfde
gebruikersnaam bij.

De literatuurcatalogus kan eenmalig worden gevuld vanuit de meegeleverde
spreadsheet. Controleer dat `MONGO_DATABASE_URL` naar je lokale
ontwikkeldatabase wijst en voer uit:

```sh
npx tsx "scripts/Literature/seed-literature.ts"
```

Dit script voegt alle rijen uit de spreadsheet toe. Voer het niet herhaaldelijk
uit op dezelfde database: het script voegt records toe en voorkomt geen
duplicaten.

## Projectstructuur

| Pad | Inhoud |
| --- | --- |
| `src/main.ts` | Start NestJS, configureert CORS en publiceert de Swagger-documentatie |
| `src/app.module.ts` | Rootmodule en configuratie van de modules en databases |
| `src/Modules/Auth/` | Authenticatie, JWT en autorisatie |
| `src/Modules/Literature/` | Literatuurcatalogus en MongoDB-repository |
| `src/Modules/ReadingList/` | Leeslijsten en leesstatus |
| `src/Modules/ReadingProfile/` | Leesprofielen |
| `src/Modules/Student/` | Studentgegevens en studentfuncties |
| `src/Modules/Teacher/` | Docentgegevens en docentfuncties |
| `src/Database/Prisma/` | PostgreSQL-service en gegenereerde Prisma Client |
| `prisma/schema.prisma` | PostgreSQL-datamodel |
| `prisma/migrations/` | Versiebeheerde PostgreSQL-migraties |
| `prisma/seed.ts` | Script voor het lokale beheeraccount |
| `scripts/e2e/` | Opzetten van testgegevens en starten van de API met testdatabases |
| `scripts/Literature/` | Script en bronbestand voor het vullen van de literatuurcatalogus |
| `test/` | Backend unit-tests |

### Architectuurmodel

Het [C4-model](./docs/c4-model.md) toont de systeemcontext en de containers
van Bookie, inclusief de frontend, backend en databases.

Een module groepeert doorgaans de controller (HTTP-routes), service
(applicatielogica), DTO's (invoer- en uitvoervormen), modellen/schema's en
repository (database-interactie).
De modellen die repository-interfaces gebruiken zijn onafhankelijk van Prisma
en Mongoose. De database-repositories vertalen tussen die modellen en de
databasevormen; Mongoose-schema's en de gegenereerde Prisma Client blijven
binnen de infrastructuurlaag.

## Frontend E2E-testmodus

De frontend heeft end-to-endtests die echte API-aanroepen doen. Daarvoor moet
de backend in **testmodus** draaien, niet met de gewone ontwikkeldatabases.
Testmodus gebruikt de aparte PostgreSQL- en MongoDB-URLs uit
`E2E_POST_DATABASE_URL` en `E2E_MONGO_DATABASE_URL`, maakt de vaste TC-06- en
TC-07-testgegevens aan en start daarna de API op poort 3000.

### Testdatabases voorbereiden

Maak aparte databases aan met exact deze namen:

- PostgreSQL: `TestPostLu1`
- MongoDB: `TestMongoLu1`

Het seedscript controleert de databasenaam in beide E2E-URLs voordat het
gegevens schrijft. Zo voorkomt het dat het per ongeluk testgegevens in een
normale ontwikkel- of productiedatabase zet.

Op een verse PostgreSQL-testdatabase moeten eerst de migraties worden
uitgevoerd. Zet `POST_DATABASE_URL` daarvoor tijdelijk op dezelfde URL als
`E2E_POST_DATABASE_URL` en voer vanuit de backendmap uit:

```sh
npx prisma generate --config ./prisma7.config.ts
npx prisma migrate deploy --config ./prisma7.config.ts
```

Controleer vóór het migreren goed dat `POST_DATABASE_URL` naar
`TestPostLu1` wijst. Zet daarna `POST_DATABASE_URL` terug naar de gewone
ontwikkeldatabase.

Als je andere namen voor de testdatabases wilt gebruiken, pas dan in
[`scripts/e2e/seed-test.ts`](./scripts/e2e/seed-test.ts) de verwachte namen aan
bij de twee aanroepen van `requireTestDatabaseUrl`. De databasepaden in
`E2E_POST_DATABASE_URL` en `E2E_MONGO_DATABASE_URL` moeten daarna exact met die
namen overeenkomen.

### E2E-tests uitvoeren

Installeer in het frontendproject eenmalig de Playwright-browsers als dat nog
niet is gebeurd:

```sh
npx playwright install
```

Start de backend in testmodus vanuit de backendmap:

```sh
npm run start:test
```

Dit commando controleert de E2E-URLs, seedt de TC-06- en TC-07-testgegevens en
start de backend met de testdatabases. Laat dit terminalvenster open. Stop
eventuele andere backend die poort 3000 gebruikt.

Open daarna een tweede terminal, ga naar de hoofdmap van het frontendproject en
voer uit:

```sh
npm run test:e2e
```

De frontend start tijdens deze run zijn eigen Vite-server. De volledige
E2E-suite bevat database-afhankelijke tests en vereist daarom dat
`npm run start:test` actief blijft. Meer details over de browser-tests staan in
de README van het frontendproject.

## Tests, build

```sh
# Backend unit-tests
npm test

# Unit-testcoverage
npm run test:cov

# Backend bouwen
npm run build

# Lintcontroles
npm run lint

# Code automatisch opmaken met Prettier
npm run format
```

## Schema wijzigen

Wijzig het Prisma-model in `prisma/schema.prisma` en maak voor een lokale
databasemigratie een benoemde migratie:

```sh
npx prisma migrate dev --config ./prisma7.config.ts --name beschrijvende_naam
npx prisma generate --config ./prisma7.config.ts
```

Commit de gegenereerde migratie uit `prisma/migrations/` samen met de wijziging.
Wijzig bestanden in `src/Database/Prisma/Generated/` niet handmatig; genereer
de Prisma Client opnieuw na een schemawijziging.
