import { existsSync } from "node:fs";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const internalReportsRoot = path.resolve(process.cwd(), "Relatorio");
const externalReportsRoot = path.resolve(process.cwd(), "..", "Relatorio");

export const REPORTS_ROOT =
  process.env.REPORTS_ROOT ||
  (existsSync(externalReportsRoot) ? externalReportsRoot : internalReportsRoot);

const reportExtensions = new Set([".html", ".htm"]);
const sourceExtensions = new Set([".csv", ".xls", ".xlsx", ".tsv"]);

export type ReportFile = {
  name: string;
  relativePath: string;
  href: string;
  size: number;
  updatedAt: string;
};

export type ReportGroup = {
  id: string;
  name: string;
  client: string;
  title: string;
  period: string;
  reportDate: string;
  publication: {
    status: string;
    domain: string;
    suggestedDomain: string;
  };
  relativePath: string;
  reports: ReportFile[];
  sources: ReportFile[];
  updatedAt: string;
};

type ReportManifest = {
  slug?: string;
  client?: string;
  title?: string;
  period?: string;
  reportDate?: string;
  primaryReport?: string;
  publication?: {
    status?: string;
    domain?: string;
    suggestedDomain?: string;
  };
};

function slug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function publicHref(relativePath: string) {
  return `/api/relatorios/${relativePath.split(path.sep).map(encodeURIComponent).join("/")}`;
}

function formatBytes(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

export function formatReportDate(value: string) {
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatReportSize(size: number) {
  return formatBytes(size);
}

async function fileInfo(root: string, fullPath: string): Promise<ReportFile> {
  const info = await stat(fullPath);
  const relativePath = path.relative(root, fullPath);

  return {
    name: path.basename(fullPath),
    relativePath,
    href: publicHref(relativePath),
    size: info.size,
    updatedAt: info.mtime.toISOString(),
  };
}

async function walkFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries
      .filter((entry) => !entry.name.startsWith("."))
      .map(async (entry) => {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) return walkFiles(fullPath);
        if (entry.isFile()) return [fullPath];
        return [];
      }),
  );

  return files.flat();
}

function isInside(baseDir: string, fullPath: string) {
  return fullPath === baseDir || fullPath.startsWith(`${baseDir}${path.sep}`);
}

function groupNameFromPath(relativeDir: string) {
  if (!relativeDir || relativeDir === ".") return "Modelos soltos";
  return relativeDir.split(path.sep)[0] || "Modelos soltos";
}

async function readManifest(fullPath: string): Promise<ReportManifest | null> {
  try {
    return JSON.parse(await readFile(fullPath, "utf8")) as ReportManifest;
  } catch {
    return null;
  }
}

export async function getReportLibrary() {
  if (!existsSync(REPORTS_ROOT)) {
    return {
      root: REPORTS_ROOT,
      groups: [] as ReportGroup[],
      totalReports: 0,
      totalSources: 0,
    };
  }

  const files = await walkFiles(REPORTS_ROOT);
  const manifestPaths = files.filter((file) => path.basename(file).toLowerCase() === "manifest.json");
  if (manifestPaths.length) {
    const groups: ReportGroup[] = [];

    for (const manifestPath of manifestPaths) {
      const manifest = await readManifest(manifestPath);
      if (!manifest) continue;

      const baseDir = path.dirname(manifestPath);
      const reportsDir = path.join(baseDir, "relatorio");
      const sourcesDir = path.join(baseDir, "fontes");
      const reports = await Promise.all(
        files
          .filter((file) => reportExtensions.has(path.extname(file).toLowerCase()) && isInside(reportsDir, file))
          .map((file) => fileInfo(REPORTS_ROOT, file)),
      );
      const sources = await Promise.all(
        files
          .filter((file) => sourceExtensions.has(path.extname(file).toLowerCase()) && isInside(sourcesDir, file))
          .map((file) => fileInfo(REPORTS_ROOT, file)),
      );

      const primaryReport = manifest.primaryReport?.replace(/[\\/]/g, path.sep);
      const sortedReports = reports.sort((a, b) => {
        if (primaryReport && a.relativePath.endsWith(primaryReport)) return -1;
        if (primaryReport && b.relativePath.endsWith(primaryReport)) return 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
      const sortedSources = sources.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      const updatedAt = [...sortedReports, ...sortedSources].reduce(
        (latest, file) => (new Date(file.updatedAt) > new Date(latest) ? file.updatedAt : latest),
        new Date(0).toISOString(),
      );
      const fallbackName = groupNameFromPath(path.relative(REPORTS_ROOT, baseDir));

      groups.push({
        id: manifest.slug ?? slug(manifest.title ?? fallbackName),
        name: manifest.title ?? fallbackName,
        client: manifest.client ?? fallbackName,
        title: manifest.title ?? fallbackName,
        period: manifest.period ?? "Periodo nao definido",
        reportDate: manifest.reportDate ?? "",
        publication: {
          status: manifest.publication?.status ?? "interno",
          domain: manifest.publication?.domain ?? "",
          suggestedDomain: manifest.publication?.suggestedDomain ?? "",
        },
        relativePath: path.relative(REPORTS_ROOT, baseDir),
        reports: sortedReports,
        sources: sortedSources,
        updatedAt,
      });
    }

    const list = groups.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

    return {
      root: REPORTS_ROOT,
      groups: list,
      totalReports: list.reduce((sum, group) => sum + group.reports.length, 0),
      totalSources: list.reduce((sum, group) => sum + group.sources.length, 0),
    };
  }

  const groups = new Map<string, ReportGroup>();

  for (const fullPath of files) {
    const extension = path.extname(fullPath).toLowerCase();
    if (!reportExtensions.has(extension) && !sourceExtensions.has(extension)) continue;

    const relativeDir = path.dirname(path.relative(REPORTS_ROOT, fullPath));
    const name = groupNameFromPath(relativeDir);
    const id = slug(name);
    const group = groups.get(id) ?? {
      id,
      name,
      client: name,
      title: name,
      period: "Periodo nao definido",
      reportDate: "",
      publication: {
        status: "legado",
        domain: "",
        suggestedDomain: "",
      },
      relativePath: relativeDir === "." ? "" : relativeDir,
      reports: [],
      sources: [],
      updatedAt: new Date(0).toISOString(),
    };

    const file = await fileInfo(REPORTS_ROOT, fullPath);
    if (reportExtensions.has(extension)) group.reports.push(file);
    if (sourceExtensions.has(extension)) group.sources.push(file);
    if (new Date(file.updatedAt) > new Date(group.updatedAt)) group.updatedAt = file.updatedAt;
    groups.set(id, group);
  }

  const list = Array.from(groups.values())
    .map((group) => ({
      ...group,
      reports: group.reports.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      sources: group.sources.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return {
    root: REPORTS_ROOT,
    groups: list,
    totalReports: list.reduce((sum, group) => sum + group.reports.length, 0),
    totalSources: list.reduce((sum, group) => sum + group.sources.length, 0),
  };
}

export function resolveReportPath(parts: string[]) {
  const requested = path.resolve(REPORTS_ROOT, ...parts);
  const insideRoot = requested === REPORTS_ROOT || requested.startsWith(`${REPORTS_ROOT}${path.sep}`);
  if (!insideRoot) return null;
  return requested;
}

export async function getReportByHost(host: string) {
  const normalizedHost = host.toLowerCase().split(":")[0];
  if (!normalizedHost || normalizedHost === "localhost" || normalizedHost === "127.0.0.1") return null;

  const library = await getReportLibrary();
  return library.groups.find((group) => {
    const domain = group.publication.domain.toLowerCase();
    const suggested = group.publication.suggestedDomain.toLowerCase();
    return domain === normalizedHost || suggested === normalizedHost;
  }) ?? null;
}
