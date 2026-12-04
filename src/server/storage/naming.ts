const USERNAME_MAX = 40;
const SONG_MAX = 80;

export function slugify(text: string, max = 80): string {
  const slug = text
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug.slice(0, max).replace(/-+$/g, "");
}

export function fileExtension(filename: string, fallback = ""): string {
  const match = /\.([A-Za-z0-9]{1,8})$/.exec(filename.trim());
  return match ? `.${match[1].toLowerCase()}` : fallback;
}

export function stripExtension(filename: string): string {
  return filename.replace(/\.[A-Za-z0-9]{1,8}$/, "");
}

export function buildFileName(input: {
  username: string;
  isAdmin: boolean;
  songName: string;
  extension: string;
}): string {
  const username = slugify(input.username, USERNAME_MAX) || "user";
  const song = slugify(input.songName, SONG_MAX) || "untitled";
  const extension = input.extension.replace(/^\.?/, ".").toLowerCase();
  const prefix = input.isAdmin ? `${username}_admin` : username;
  return `${prefix}_${song}${extension}`;
}

export function withUniqueSuffix(fileName: string, id: string): string {
  const dot = fileName.lastIndexOf(".");
  if (dot < 1) return `${fileName}-${id}`;
  return `${fileName.slice(0, dot)}-${id}${fileName.slice(dot)}`;
}
