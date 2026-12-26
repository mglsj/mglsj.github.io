import { cp, readdir, unlink } from "node:fs/promises";

// Pages publishes the root of main. Only _astro contains hashed build output.
for (const file of await readdir("dist")) {
  await cp(`dist/${file}`, file, { recursive: true });
}
const generated = new Set(await readdir("dist/_astro"));
for (const file of await readdir("_astro")) {
  if (!generated.has(file)) await unlink(`_astro/${file}`);
}
