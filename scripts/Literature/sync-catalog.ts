import 'dotenv/config';
import { readFileSync } from 'node:fs';
import mongoose from 'mongoose';
import XLSX from 'xlsx';
import {
  Literature,
  LiteratureSchema,
} from '../../src/Modules/Literature/Models/Literature.schema.js';

// Koppelt de boeken in MongoDB aan de cataloguscodes van de recommender.
// Bestaande boeken houden hun _id (leeslijsten blijven dus kloppen),
// ontbrekende boeken worden toegevoegd. Opnieuw draaien is veilig.
const csvFile = './scripts/Literature/cleaned_Leesmateriaal.csv';

const workbook = XLSX.read(readFileSync(csvFile, 'utf8'), {
  type: 'string',
  raw: true,
});
const rows = XLSX.utils.sheet_to_json<Record<string, string>>(
  workbook.Sheets[workbook.SheetNames[0]],
  { defval: '' },
);

const text = (value: unknown) => String(value ?? '').trim();
const list = (value: unknown) =>
  text(value)
    .split(/[;,]/)
    .map((item) => item.trim())
    .filter(Boolean);
const key = (title: string) => title.trim().toLowerCase();

await mongoose.connect(process.env.MONGO_DATABASE_URL!);

try {
  const Model =
    mongoose.models[Literature.name] ??
    mongoose.model(Literature.name, LiteratureSchema);
  await Model.createIndexes();

  // Volgorde van invoegen, zodat dubbele titels in CSV-volgorde gekoppeld worden.
  const existing = await Model.find().sort({ _id: 1 }).exec();
  const linked = new Set(existing.map((doc) => doc.cataloguscode));
  const free = new Map<string, typeof existing>();
  for (const doc of existing) {
    if (doc.cataloguscode) continue;
    free.set(key(doc.title), [...(free.get(key(doc.title)) ?? []), doc]);
  }

  let updated = 0;
  let inserted = 0;

  for (const row of rows) {
    const cataloguscode = text(row['cataloguscode']);
    if (!cataloguscode || linked.has(cataloguscode)) continue;

    const match = free.get(key(text(row['Titel'])))?.shift();
    if (match) {
      await Model.updateOne({ _id: match._id }, { $set: { cataloguscode } });
      updated++;
      continue;
    }

    const pages = Number(row['aantal_paginas']);
    await Model.create({
      cataloguscode,
      title: text(row['Titel']),
      author: list(row['Auteur']).join(', ') || 'Onbekend',
      description: text(row['Korte omschrijving']) || 'Geen beschrijving',
      type: text(row['Type materiaal']) || 'Onbekend',
      level: text(row['Niveau']) || 'Onbekend',
      themes: list(row['trefwoorden']),
      genre: list(row['genre']),
      length: pages > 0 ? pages : undefined,
      url: text(row['bron_url']) || undefined,
    });
    inserted++;
  }

  console.log(`Gekoppeld: ${updated}, toegevoegd: ${inserted}.`);
} finally {
  await mongoose.disconnect();
}
