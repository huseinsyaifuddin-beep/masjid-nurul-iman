import { freshSite } from "./defaults";
import { parseDocument, type CmsMedia, type CmsVersion, type SiteDocument } from "./model";
import { getSupabase } from "./supabase";
import { canvasImageFile, compactLocalImage, decodeImageFile, imageMime, MAX_UPLOAD_BYTES, validateImageFile } from "./image-processing";

const PREFIX = "nurul-iman-cms-v1:";
export const LOCAL_PUBLIC_KEY = PREFIX + "published";
type Snapshot = { document: SiteDocument; revision: number };
function decode(value: unknown): SiteDocument { return value && typeof value === "object" && Object.keys(value).length === 0 ? freshSite() : parseDocument(value); }
function localSnapshot(key: string): Snapshot {
  const raw = localStorage.getItem(key);
  if (!raw) return { document: freshSite(), revision: 0 };
  const value = JSON.parse(raw);
  return { document: parseDocument(value.document), revision: Number(value.revision) || 0 };
}
function writeLocal(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { throw new Error("Penyimpanan lokal penuh atau tidak tersedia. Kurangi ukuran gambar atau ekspor draf sebelum melanjutkan."); }
}
function fail(error: { message: string } | null) {
  if (!error) return;
  if (error.message.includes("CMS_CONFLICT")) throw new Error("Data sudah berubah di tab atau perangkat lain. Muat ulang data sebelum menyimpan kembali.");
  if (error.message.includes("CMS_FORBIDDEN")) throw new Error("Akun ini tidak memiliki akses administrator.");
  throw new Error(error.message);
}
export async function loadPublished(): Promise<Snapshot> {
  const client = getSupabase();
  if (!client) return localSnapshot(LOCAL_PUBLIC_KEY);
  const { data, error } = await client.from("cms_sites").select("document,revision").eq("id", "main").maybeSingle();
  fail(error);
  return data ? { document: decode(data.document), revision: data.revision } : { document: freshSite(), revision: 0 };
}
export async function loadEditor(): Promise<{ draft: Snapshot; published: Snapshot }> {
  const published = await loadPublished(), client = getSupabase();
  if (!client) return { published, draft: localStorage.getItem(PREFIX + "draft") ? localSnapshot(PREFIX + "draft") : { document: structuredClone(published.document), revision: 0 } };
  const { data, error } = await client.from("cms_drafts").select("document,revision").eq("id", "main").maybeSingle();
  fail(error);
  return { published, draft: data ? { document: decode(data.document), revision: data.revision } : { document: structuredClone(published.document), revision: 0 } };
}
export async function saveDraft(input: SiteDocument, expectedRevision: number): Promise<number> {
  const document = parseDocument(input), client = getSupabase();
  if (!client) {
    const current = localSnapshot(PREFIX + "draft");
    if (current.revision !== expectedRevision) throw new Error("Draf sudah berubah di tab lain. Ekspor perubahan Anda, kemudian muat ulang data.");
    const revision = expectedRevision + 1;
    writeLocal(PREFIX + "draft", { document, revision });
    return revision;
  }
  const { data, error } = await client.rpc("cms_save_draft", { p_document: document, p_expected_revision: expectedRevision });
  fail(error); return data as number;
}
export async function publishDocument(input: SiteDocument, expectedRevision: number): Promise<number> {
  const document = parseDocument(input), client = getSupabase();
  let revision: number;
  if (!client) {
    const current = localSnapshot(LOCAL_PUBLIC_KEY);
    if (current.revision !== expectedRevision) throw new Error("Versi publikasi sudah berubah di tab lain. Muat ulang sebelum menerbitkan.");
    revision = expectedRevision + 1;
    const versions = await listVersions();
    const history = [{ id: crypto.randomUUID(), document, revision, createdAt: new Date().toISOString() }, ...versions].slice(0, 10);
    // Write the history first so a full browser quota never advances the public revision silently.
    writeLocal(PREFIX + "versions", history);
    writeLocal(LOCAL_PUBLIC_KEY, { document, revision });
  } else {
    const { data, error } = await client.rpc("cms_publish", { p_document: document, p_expected_revision: expectedRevision });
    fail(error); revision = data as number;
  }
  window.dispatchEvent(new Event("cms-published"));
  return revision;
}
export async function listVersions(): Promise<CmsVersion[]> {
  const client = getSupabase();
  if (!client) return JSON.parse(localStorage.getItem(PREFIX + "versions") || "[]");
  const { data, error } = await client.from("cms_versions").select("id,revision,created_at,document").order("revision", { ascending: false }).limit(20);
  fail(error);
  return (data || []).map(r => ({ id: r.id, revision: r.revision, createdAt: r.created_at, document: decode(r.document) }));
}
export async function listMedia(): Promise<CmsMedia[]> {
  const client = getSupabase();
  if (!client) return JSON.parse(localStorage.getItem(PREFIX + "media") || "[]");
  const { data, error } = await client.storage.from("cms-media").list("public", { limit: 100, sortBy: { column: "created_at", order: "desc" } });
  fail(error);
  return (data || []).filter(f => f.id).map(f => ({ id: f.id!, name: f.name, size: Number(f.metadata?.size) || 0, createdAt: f.created_at || "1970-01-01T00:00:00Z", url: client.storage.from("cms-media").getPublicUrl(`public/${f.name}`).data.publicUrl }));
}
export async function uploadMedia(file: File): Promise<CmsMedia> {
  validateImageFile(file);
  const client = getSupabase(), id = crypto.randomUUID();
  let url: string;
  if (client) {
    if (file.size > MAX_UPLOAD_BYTES) {
      const decoded = await decodeImageFile(file);
      try {
        const scale = Math.min(1, 1920 / Math.max(decoded.width, decoded.height)), canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(decoded.width * scale)); canvas.height = Math.max(1, Math.round(decoded.height * scale));
        const context = canvas.getContext("2d"); if (!context) throw new Error("Browser tidak mendukung pemrosesan gambar.");
        context.drawImage(decoded.image, 0, 0, canvas.width, canvas.height); file = await canvasImageFile(canvas, file.name);
      } finally { decoded.close(); }
    }
    const mime = imageMime(file), ext = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" }[mime];
    const key = `public/${id}.${ext}`;
    const { error } = await client.storage.from("cms-media").upload(key, file, { contentType: mime, upsert: false });
    fail(error); url = client.storage.from("cms-media").getPublicUrl(key).data.publicUrl;
  } else url = await compactLocalImage(file);
  const media = { id, name: file.name, url, createdAt: new Date().toISOString(), size: file.size };
  if (!client) writeLocal(PREFIX + "media", [media, ...(await listMedia())]);
  return media;
}
