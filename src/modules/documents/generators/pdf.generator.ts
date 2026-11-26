import puppeteer, { type Browser } from "puppeteer";
import Handlebars from "handlebars";

import { readFile } from "node:fs/promises";
import path from "node:path";

const MODULE_DIR = path.resolve(process.cwd(), "src/modules/documents");
const TEMPLATE_DIR = path.join(MODULE_DIR, "templates");
const ASSET_DIR = path.join(MODULE_DIR, "assets");

type CompiledTemplate = ReturnType<typeof Handlebars.compile>;

// ---------- caches (templates & assets are read once per process) ----------
const templateCache = new Map<string, CompiledTemplate>();
const assetCache = new Map<string, string>();

const getTemplate = async (name: string): Promise<CompiledTemplate> => {
    let template = templateCache.get(name);

    if (!template) {
        const source = await readFile(path.join(TEMPLATE_DIR, name), "utf-8");
        template = Handlebars.compile(source, { strict: true });
        templateCache.set(name, template);
    }

    return template;
};

const MIME_TYPES: Record<string, string> = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
};

// Load a file from assets/ and convert it into a data URL.
export const loadAssetAsDataURL = async (filename: string): Promise<string> => {
    let dataUrl = assetCache.get(filename);

    if (!dataUrl) {
        const file = await readFile(path.join(ASSET_DIR, filename));
        const mime = MIME_TYPES[path.extname(filename).toLowerCase()] ?? "application/octet-stream";

        dataUrl = `data:${mime};base64,${file.toString("base64")}`;
        assetCache.set(filename, dataUrl);
    }

    return dataUrl;
};

// Same as loadAssetAsDataURL, but returns "" when the file does not exist.
export const loadOptionalAssetAsDataURL = async (filename: string): Promise<string> => {
    try {
        return await loadAssetAsDataURL(filename);
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return "";
        throw error;
    }
};

// ---------- shared browser (one Chrome per process, one page per PDF) ----------
let browserPromise: Promise<Browser> | null = null;

const getBrowser = (): Promise<Browser> => {
    if (!browserPromise) {
        browserPromise = puppeteer
            .launch({
                headless: true,
                args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
            })
            .then((browser) => {
                // if Chrome crashes, the next call launches a fresh one
                browser.on("disconnected", () => {
                    browserPromise = null;
                });
                return browser;
            })
            .catch((error) => {
                browserPromise = null;
                throw error;
            });
    }

    return browserPromise;
};

export const closeBrowser = async (): Promise<void> => {
    if (!browserPromise) return;

    const browser = await browserPromise;
    browserPromise = null;
    await browser.close();
};

// ---------- render ----------
// Page size & orientation come from the template's @page rule.
export const renderPDF = async (
    templateName: string,
    data: Record<string, unknown>
): Promise<Buffer> => {
    const template = await getTemplate(templateName);
    const html = template(data);

    const browser = await getBrowser();
    const page = await browser.newPage();

    try {
        // everything is inlined as data URLs, so there is no network to wait for
        await page.setContent(html, { waitUntil: "load" });
        await page.evaluate(() => document.fonts.ready);

        // Shrink any `.fit` element until its text fits on one line (min 50% of the original size)
        await page.evaluate(() => {
            document.querySelectorAll<HTMLElement>(".fit").forEach((el) => {
                const original = parseFloat(getComputedStyle(el).fontSize);
                let size = original;

                while (el.scrollWidth > el.clientWidth && size > original * 0.5) {
                    size -= 0.5;
                    el.style.fontSize = `${size}px`;
                }
            });
        });

        const pdf = await page.pdf({
            printBackground: true,
            preferCSSPageSize: true,
        });

        return Buffer.from(pdf);
    } finally {
        await page.close();
    }
};
