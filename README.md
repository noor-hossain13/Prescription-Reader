# OshudhScan

**Prescription information and medicine-safety decision support for Bangladesh.**

OshudhScan is a hackathon prototype by **The Innovators**, a four-member team. It explores how patients and caregivers could better understand prescription information, review selected medicine-safety alerts, and find healthcare or pharmacy services.

> **Prototype notice:** OshudhScan is not a medical device, diagnosis, or prescription. It does not replace a doctor or pharmacist. Always confirm medicines and instructions with a qualified healthcare professional.

## Screenshots

| Home and medicine checker | Example safety-rule result |
| --- | --- |
| ![OshudhScan home screen](public/screenshots/home.png) | ![Interaction checker showing a sample rule-based alert](public/screenshots/interaction-check.png) |

Screenshots show the local prototype using sample content, not real patient information.

## Why we built it

Handwritten prescriptions and medicine instructions can be difficult to interpret. Patients may also have trouble checking for selected medicine interactions or finding a nearby pharmacy or care service. We built OshudhScan to explore a clearer, bilingual path from prescription information to a pharmacist-reviewed next step.

## What it can do

- Explore curated prescription examples and match medicine names to a small medicine knowledge base.
- Check entered medicines against a deterministic set of safety rules and display selected alerts.
- Switch between English and Bangla.
- Explore medicine information, reminders, pharmacy tools, and healthcare-directory views.
- Upload a prescription photo for the OCR flow when the required AI service is configured.

The current demo includes a **26-medicine formulary** and **13 curated safety rules**. The sample prescriptions bypass OCR; live photo OCR, AI explanations, and text-to-speech require external service configuration. Some pharmacy and directory data is demo, community-sourced, or unverified. Stock is not guaranteed. See [known limitations](docs/LIMITATIONS.md) for details.

## Technology

- **Web app:** Next.js 16, React 19, TypeScript
- **UI:** Tailwind CSS 4, shadcn/ui components, Lucide icons
- **Data:** Prisma with SQLite for local development
- **State:** Zustand
- **Optional AI services:** `z-ai-web-dev-sdk` for configured OCR, explanations, assistant, and speech features

AI can assist with reading or explanation. Medicine matching and safety findings are handled separately by deterministic application rules; they are not a complete pharmacopoeia and must be reviewed by a professional.

## Run locally

### Requirements

- [Bun](https://bun.sh/) 1.x
- Git

### Windows PowerShell

```powershell
git clone https://github.com/noor-hossain13/Prescription-Reader.git
Set-Location Prescription-Reader
Copy-Item .env.example .env
New-Item -ItemType Directory -Force db | Out-Null
bun install
bun run db:generate
bun run db:push
bun run scripts/seed.ts
bun run dev
```

### macOS / Linux

```bash
git clone https://github.com/noor-hossain13/Prescription-Reader.git
cd Prescription-Reader
cp .env.example .env
mkdir -p db
bun install
bun run db:generate
bun run db:push
bun run scripts/seed.ts
bun run dev
```

Open [http://localhost:3000](http://localhost:3000). Create an account in the app to explore user-specific features.

`db:push` is intended for a fresh local development database. Do not use it as a production migration strategy. Local environment files, databases, and uploaded files are excluded from Git.

### Optional service configuration

The app can run locally without live AI credentials, but AI-backed features will be unavailable until their service is configured. Google Places search also requires a `GOOGLE_MAPS_API_KEY`. Keep credentials in your local environment; never commit secrets. See [setup](docs/SETUP.md) and [deployment notes](docs/DEPLOYMENT.md).

## Checks

```bash
bun test
bun run lint
```

## Project structure

```text
src/app/              Next.js pages and API routes
src/components/rx/    Application views
src/lib/              Domain logic, medicine data, safety rules, and localization
prisma/               Database schema
scripts/              Seed and maintenance scripts
tests/                Unit and API smoke tests
docs/                 Setup, architecture, limitations, and roadmap
public/screenshots/   README screenshots
```

## Team

Built by team **The Innovators**\
Team Leader & Architect: Noor Hossain\
Designer: Bijoy Kumar Ray\
Developer: Sudipto Ghosh Turjo\
Researcher: Md. Nazmul Islam Hridoy\

## More information

- [Architecture](docs/ARCHITECTURE.md)
- [Feature status](docs/FEATURES.md)
- [Known limitations](docs/LIMITATIONS.md)
- [Roadmap](docs/ROADMAP.md)
- [Security notes](docs/SECURITY.md)

## License

No license has been added yet. Unless a license is provided, reuse and redistribution are not granted by this repository.
