// Writes the built site: only what changed, so it can be served meanwhile and git sees only that.
import fs from "fs";
import path from "path";

// every file under a folder: its path there (address before it, as "images/") → its path on the disk
export function filesUnder(folder, address = "", found = new Map()) {
  if (!fs.existsSync(folder)) return found;
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) filesUnder(file, `${address}${entry.name}/`, found);
    else found.set(address + entry.name, file);
  }
  return found;
}
const statOf = file => fs.statSync(file, { bigint: true });
const makeFolderOf = file => fs.mkdirSync(path.dirname(file), { recursive: true });

function writeFile(file, content, exists) {
  const body = Buffer.from(content);
  if (exists && fs.readFileSync(file).equals(body)) return false;
  makeFolderOf(file);
  fs.writeFileSync(file, body);
  return true;
}
// a picture is linked, not copied, where the disk allows: the same file as import/'s takes no room
function writePicture(file, source, exists) {
  const wanted = statOf(source), now = exists ? statOf(file) : null;
  const isLinked = now?.ino === wanted.ino, isCopy = now?.size === wanted.size && now.mtimeMs === wanted.mtimeMs;
  if (isLinked || isCopy) return false;
  makeFolderOf(file);
  fs.rmSync(file, { force: true });
  try {
    fs.linkSync(source, file);
  } catch {
    fs.copyFileSync(source, file);
    fs.utimesSync(file, new Date(), new Date(Number(wanted.mtimeMs)));
  }
  return true;
}
// a file that is no longer part of the site goes, and the folders it leaves empty
function removeFile(file, folder) {
  fs.rmSync(file);
  for (let parent = path.dirname(file); parent !== folder && !fs.readdirSync(parent).length;) {
    fs.rmdirSync(parent);
    parent = path.dirname(parent);
  }
}

// folder: the site's; files: a path in it → its content; pictures: a path in it → the file it is. How many changed
export function writeSite(folder, files, pictures) {
  const existing = filesUnder(folder);
  let changes = 0;
  for (const [name, content] of files) changes += writeFile(path.join(folder, name), content, existing.has(name));
  for (const [name, source] of pictures) changes += writePicture(path.join(folder, name), source, existing.has(name));
  for (const [name, file] of existing) {
    if (files.has(name) || pictures.has(name)) continue;
    removeFile(file, folder);
    changes++;
  }
  return changes;
}
