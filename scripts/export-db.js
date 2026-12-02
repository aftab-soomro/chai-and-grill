// npm run export-db
// Exports every MongoDB collection to /database/<collection>.json.
// Files use MongoDB Extended JSON, so ObjectIds and dates survive a re-import:
//   mongoimport --uri "$MONGODB_URI" --collection users --jsonArray --file database/users.json
// User documents contain bcrypt password HASHES only — never plain passwords.
import "./load-env.js";
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import { connectDB } from "../lib/db.js";

const OUTPUT_DIR = path.join(process.cwd(), "database");

async function main() {
  await connectDB();
  const db = mongoose.connection.db;
  const { EJSON } = mongoose.mongo.BSON;

  const collections = (await db.listCollections({}, { nameOnly: true }).toArray())
    .map((collection) => collection.name)
    .filter((name) => !name.startsWith("system."))
    .sort();

  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  console.log(`Exporting ${collections.length} collections from "${db.databaseName}"…`);

  for (const name of collections) {
    const documents = await db.collection(name).find({}).sort({ _id: 1 }).toArray();
    const json = EJSON.stringify(documents, undefined, 2, { relaxed: true });
    await fs.writeFile(path.join(OUTPUT_DIR, `${name}.json`), `${json}\n`, "utf8");
    console.log(`  ✔ database/${name}.json (${documents.length} documents)`);
  }
  console.log("Done.");
}

main()
  .catch((error) => {
    console.error("\nExport failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
