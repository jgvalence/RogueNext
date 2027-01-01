// Convert the accepted paintings of heroes, allies and endings to game assets.
import fs from "node:fs";
import os from "node:os";
import sharp from "sharp";

const root = "docs/character-art-2027-01-01";
const out = "public/images/characters/painted-v1";
const places = "public/images/rooms/painted-v1";
fs.mkdirSync(out, { recursive: true });
let count = 0;
for (const file of fs.readdirSync(root).filter((f) => f.endsWith(".json"))) {
  const { id, source, face, place } = JSON.parse(
    fs.readFileSync(`${root}/${file}`, "utf8")
  );
  // "~" stands for the home folder: the repository is public.
  const original = source.replace(/^~/, os.homedir());
  if (!fs.existsSync(original)) continue;
  // The endings are shown like the other places of the Library.
  for (const [suffix, width] of place
    ? [
        ["-small", 480],
        ["", 960],
        ["-full", 1536],
      ]
    : [["", 768]]) {
    await sharp(original)
      .resize(width, Math.round((width * 2) / 3), { fit: "cover" })
      .webp({ quality: 84 })
      .toFile(`${place ? places : out}/${id}${suffix}.webp`);
  }
  count++;
  if (place) continue;
  // The phone shows 58 pixels at most: cut close around the face.
  const picture = await sharp(original).metadata();
  const height = Math.round(picture.height * 0.56);
  const width = Math.round((height * 5) / 6);
  const keep = (value, room) => Math.round(Math.min(Math.max(value, 0), room));
  await sharp(original)
    .extract({
      left: keep(face[0] * picture.width - width / 2, picture.width - width),
      top: keep(
        face[1] * picture.height - height * 0.42,
        picture.height - height
      ),
      width,
      height,
    })
    .resize(240, 288)
    .webp({ quality: 82 })
    .toFile(`${out}/${id}-thumb.webp`);
}
console.log(`${count} pictures prepared`);
