"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = require("http");
const crypto_1 = require("crypto");
const fs_1 = require("fs");
const path_1 = require("path");
const PORT = Number(process.env.PORT || 4317);
const ROOT = process.cwd();
const STORAGE_DIR = (0, path_1.join)(ROOT, "storage");
const STORE_PATH = (0, path_1.join)(STORAGE_DIR, "app-db.json");
const sessions = new Map();
const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".md": "text/plain; charset=utf-8",
    ".sql": "text/plain; charset=utf-8",
    ".command": "text/plain; charset=utf-8"
};
function nowIso() {
    return new Date().toISOString();
}
function slugify(value) {
    const base = value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return base;
}
function hashPassword(password) {
    const salt = (0, crypto_1.randomBytes)(16).toString("hex");
    const hash = (0, crypto_1.scryptSync)(password, salt, 64).toString("hex");
    return `${salt}:${hash}`;
}
function verifyPassword(password, storedHash) {
    const [salt, originalHash] = storedHash.split(":");
    if (!salt || !originalHash)
        return false;
    const comparisonHash = (0, crypto_1.scryptSync)(password, salt, 64);
    const originalBuffer = Buffer.from(originalHash, "hex");
    if (comparisonHash.length !== originalBuffer.length)
        return false;
    return (0, crypto_1.timingSafeEqual)(comparisonHash, originalBuffer);
}
function ensureStore() {
    if (!(0, fs_1.existsSync)(STORAGE_DIR)) {
        (0, fs_1.mkdirSync)(STORAGE_DIR, { recursive: true });
    }
    if (!(0, fs_1.existsSync)(STORE_PATH)) {
        const adminEmail = process.env.ADMIN_EMAIL || "admin@afiliado.local";
        const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
        const initialStore = {
            admin: {
                email: adminEmail,
                passwordHash: hashPassword(adminPassword)
            },
            affiliateLinks: {
                shop1_url: null,
                shop2_url: null,
                shop3_url: null
            },
            users: [],
            collections: {}
        };
        (0, fs_1.writeFileSync)(STORE_PATH, JSON.stringify(initialStore, null, 2));
    }
}
function readStore() {
    ensureStore();
    return JSON.parse((0, fs_1.readFileSync)(STORE_PATH, "utf8"));
}
function writeStore(store) {
    (0, fs_1.writeFileSync)(STORE_PATH, JSON.stringify(store, null, 2));
}
function parseCookies(req) {
    const cookieHeader = req.headers.cookie || "";
    return cookieHeader.split(";").reduce((acc, part) => {
        const trimmed = part.trim();
        if (!trimmed)
            return acc;
        const index = trimmed.indexOf("=");
        if (index === -1)
            return acc;
        const key = trimmed.slice(0, index);
        const value = trimmed.slice(index + 1);
        acc[key] = decodeURIComponent(value);
        return acc;
    }, {});
}
function getSessionUser(req) {
    const sid = parseCookies(req).afi2026sid;
    return sid ? sessions.get(sid) || null : null;
}
function setSession(res, user) {
    const sid = (0, crypto_1.randomBytes)(24).toString("hex");
    sessions.set(sid, user);
    res.setHeader("Set-Cookie", `afi2026sid=${sid}; Path=/; HttpOnly; SameSite=Lax`);
}
function clearSession(req, res) {
    const sid = parseCookies(req).afi2026sid;
    if (sid)
        sessions.delete(sid);
    res.setHeader("Set-Cookie", "afi2026sid=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax");
}
function sendJson(res, payload, status = 200) {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(payload));
}
function sendText(res, body, status = 200, contentType = "text/html; charset=utf-8") {
    res.statusCode = status;
    res.setHeader("Content-Type", contentType);
    res.end(body);
}
function readBody(req) {
    return new Promise((resolve) => {
        const chunks = [];
        req.on("data", (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
        req.on("end", () => {
            const raw = Buffer.concat(chunks).toString("utf8");
            if (!raw) {
                resolve({});
                return;
            }
            try {
                resolve(JSON.parse(raw));
            }
            catch {
                resolve({});
            }
        });
    });
}
function requireAdmin(req, res) {
    const user = getSessionUser(req);
    if (!user || user.role !== "admin") {
        sendJson(res, { ok: false, error: "Admin não autenticado." }, 401);
        return null;
    }
    return user;
}
function requireUser(req, res) {
    const user = getSessionUser(req);
    if (!user || user.role !== "user") {
        sendJson(res, { ok: false, error: "Usuário não autenticado." }, 401);
        return null;
    }
    return user;
}
function computeCollectionStats(collection) {
    let ownedCore = 0;
    let duplicates = 0;
    Object.entries(collection).forEach(([index, qty]) => {
        const numericIndex = Number(index);
        const numericQty = Number(qty) || 0;
        if (numericQty > 0 && numericIndex < 980)
            ownedCore += 1;
        if (numericQty > 1)
            duplicates += numericQty - 1;
    });
    return {
        owned_core: ownedCore,
        percent: Math.round((ownedCore / 980) * 1000) / 10,
        duplicates
    };
}
async function handleApi(req, res, url) {
    const pathname = url.pathname;
    const method = req.method || "GET";
    const store = readStore();
    if (pathname === "/api/login" && method === "POST") {
        const input = await readBody(req);
        const email = String(input.email || "").trim();
        const password = String(input.password || "");
        const mode = String(input.mode || "user");
        if (!email || !password) {
            sendJson(res, { ok: false, error: "Preencha e-mail e senha." }, 422);
            return;
        }
        if (mode === "admin") {
            if (email !== store.admin.email || !verifyPassword(password, store.admin.passwordHash)) {
                sendJson(res, { ok: false, error: "Credenciais de admin inválidas." }, 401);
                return;
            }
            setSession(res, { role: "admin", email });
            sendJson(res, { ok: true, role: "admin", email });
            return;
        }
        const user = store.users.find((item) => item.email === email);
        if (!user || !user.is_active || !verifyPassword(password, user.passwordHash)) {
            sendJson(res, { ok: false, error: "Usuário inválido ou não liberado." }, 401);
            return;
        }
        setSession(res, { role: "user", id: user.id, email: user.email });
        sendJson(res, { ok: true, role: "user", email: user.email, id: user.id });
        return;
    }
    if (pathname === "/api/logout" && method === "POST") {
        clearSession(req, res);
        sendJson(res, { ok: true });
        return;
    }
    if (pathname === "/api/session" && method === "GET") {
        sendJson(res, { ok: true, user: getSessionUser(req) });
        return;
    }
    if (pathname === "/api/admin-users") {
        if (!requireAdmin(req, res))
            return;
        if (method === "GET") {
            sendJson(res, { ok: true, users: [...store.users].sort((a, b) => b.id - a.id) });
            return;
        }
        if (method === "POST") {
            const input = await readBody(req);
            const email = String(input.email || "").trim();
            const password = String(input.password || "");
            const isActive = input.is_active === undefined ? 1 : Number(Boolean(input.is_active));
            if (!email || !password) {
                sendJson(res, { ok: false, error: "Informe e-mail e senha do usuário." }, 422);
                return;
            }
            if (store.users.some((item) => item.email === email)) {
                sendJson(res, { ok: false, error: "E-mail já cadastrado." }, 409);
                return;
            }
            const nextId = store.users.reduce((max, item) => Math.max(max, item.id), 0) + 1;
            store.users.push({
                id: nextId,
                email,
                passwordHash: hashPassword(password),
                is_active: isActive,
                created_at: nowIso(),
                display_name: null,
                public_slug: `colecionador-${nextId}`,
                allow_public_ranking: 1
            });
            writeStore(store);
            sendJson(res, { ok: true });
            return;
        }
    }
    if (pathname === "/api/admin-user-status" && method === "POST") {
        if (!requireAdmin(req, res))
            return;
        const input = await readBody(req);
        const id = Number(input.id || 0);
        const isActive = Number(Boolean(input.is_active));
        const user = store.users.find((item) => item.id === id);
        if (!user) {
            sendJson(res, { ok: false, error: "Usuário inválido." }, 422);
            return;
        }
        user.is_active = isActive;
        writeStore(store);
        sendJson(res, { ok: true });
        return;
    }
    if (pathname === "/api/affiliate-links") {
        if (method === "GET") {
            sendJson(res, { ok: true, links: store.affiliateLinks });
            return;
        }
        if (!requireAdmin(req, res))
            return;
        if (method === "POST") {
            const input = await readBody(req);
            store.affiliateLinks = {
                shop1_url: String(input.shop1_url || "").trim() || null,
                shop2_url: String(input.shop2_url || "").trim() || null,
                shop3_url: String(input.shop3_url || "").trim() || null
            };
            writeStore(store);
            sendJson(res, { ok: true });
            return;
        }
    }
    if (pathname === "/api/collection") {
        const user = requireUser(req, res);
        if (!user)
            return;
        if (method === "GET") {
            sendJson(res, {
                ok: true,
                collection: store.collections[String(user.id)] || {}
            });
            return;
        }
        if (method === "POST") {
            const input = await readBody(req);
            const collection = input.collection;
            if (!collection || typeof collection !== "object" || Array.isArray(collection)) {
                sendJson(res, { ok: false, error: "Collection inválida." }, 422);
                return;
            }
            store.collections[String(user.id)] = collection;
            writeStore(store);
            sendJson(res, { ok: true });
            return;
        }
    }
    if (pathname === "/api/profile") {
        const user = requireUser(req, res);
        if (!user)
            return;
        const userRecord = store.users.find((item) => item.id === user.id);
        if (!userRecord) {
            sendJson(res, { ok: false, error: "Usuário não encontrado." }, 404);
            return;
        }
        if (method === "GET") {
            sendJson(res, {
                ok: true,
                profile: {
                    id: userRecord.id,
                    email: userRecord.email,
                    display_name: userRecord.display_name,
                    public_slug: userRecord.public_slug,
                    allow_public_ranking: userRecord.allow_public_ranking
                }
            });
            return;
        }
        if (method === "POST") {
            const input = await readBody(req);
            const displayName = String(input.display_name || "").trim();
            const allowPublicRanking = input.allow_public_ranking === undefined ? 1 : Number(Boolean(input.allow_public_ranking));
            let slug = slugify(String(input.public_slug || "").trim());
            if (!slug)
                slug = `colecionador-${user.id}`;
            const slugInUse = store.users.some((item) => item.id !== user.id && item.public_slug === slug);
            if (slugInUse) {
                sendJson(res, { ok: false, error: "Slug público já está em uso." }, 409);
                return;
            }
            userRecord.display_name = displayName || null;
            userRecord.public_slug = slug;
            userRecord.allow_public_ranking = allowPublicRanking;
            writeStore(store);
            sendJson(res, {
                ok: true,
                profile: {
                    display_name: userRecord.display_name || "",
                    public_slug: userRecord.public_slug,
                    allow_public_ranking: userRecord.allow_public_ranking
                }
            });
            return;
        }
    }
    if (pathname === "/api/public-collection" && method === "GET") {
        const slug = String(url.searchParams.get("slug") || "").trim();
        if (!slug) {
            sendJson(res, { ok: false, error: "Slug ausente." }, 422);
            return;
        }
        const user = store.users.find((item) => item.public_slug === slug && item.is_active === 1);
        if (!user) {
            sendJson(res, { ok: false, error: "Coleção não encontrada." }, 404);
            return;
        }
        sendJson(res, {
            ok: true,
            collection: store.collections[String(user.id)] || {},
            owner: {
                display_name: user.display_name || user.public_slug,
                public_slug: user.public_slug,
                allow_public_ranking: user.allow_public_ranking
            }
        });
        return;
    }
    if (pathname === "/api/leaderboard" && method === "GET") {
        const leaders = store.users
            .filter((item) => item.is_active === 1 && item.allow_public_ranking === 1 && item.public_slug)
            .map((item) => {
            const stats = computeCollectionStats(store.collections[String(item.id)] || {});
            return {
                display_name: item.display_name || item.public_slug,
                public_slug: item.public_slug,
                owned_core: stats.owned_core,
                percent: stats.percent,
                duplicates: stats.duplicates
            };
        })
            .sort((a, b) => {
            if (b.owned_core !== a.owned_core)
                return b.owned_core - a.owned_core;
            return b.duplicates - a.duplicates;
        })
            .slice(0, 100);
        sendJson(res, { ok: true, leaders });
        return;
    }
    sendJson(res, { ok: false, error: "Rota não encontrada." }, 404);
}
function getStaticPath(pathname) {
    if (pathname === "/")
        return (0, path_1.join)(ROOT, "index.html");
    if (pathname === "/login")
        return (0, path_1.join)(ROOT, "login.html");
    if (pathname === "/login.html")
        return (0, path_1.join)(ROOT, "login.html");
    if (pathname === "/admin")
        return (0, path_1.join)(ROOT, "admin.html");
    if (pathname === "/admin.html")
        return (0, path_1.join)(ROOT, "admin.html");
    if (pathname === "/app")
        return (0, path_1.join)(ROOT, "app.html");
    if (pathname === "/app.html")
        return (0, path_1.join)(ROOT, "app.html");
    if (pathname === "/shared")
        return (0, path_1.join)(ROOT, "shared.html");
    if (pathname === "/shared.html")
        return (0, path_1.join)(ROOT, "shared.html");
    const safePath = (0, path_1.normalize)(pathname).replace(/^(\.\.[/\\])+/, "");
    return (0, path_1.join)(ROOT, safePath);
}
function serveFile(res, pathname) {
    const filePath = getStaticPath(pathname);
    if (!(0, fs_1.existsSync)(filePath)) {
        sendText(res, "Arquivo não encontrado.", 404, "text/plain; charset=utf-8");
        return;
    }
    const body = (0, fs_1.readFileSync)(filePath);
    let contentType = MIME_TYPES[(0, path_1.extname)(filePath).toLowerCase()] || "application/octet-stream";
    res.statusCode = 200;
    res.setHeader("Content-Type", contentType);
    res.end(body);
}
const server = (0, http_1.createServer)(async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host || `127.0.0.1:${PORT}`}`);
    try {
        if (url.pathname.startsWith("/api/")) {
            await handleApi(req, res, url);
            return;
        }
        serveFile(res, url.pathname);
    }
    catch (error) {
        console.error(error);
        sendJson(res, { ok: false, error: "Erro interno do servidor." }, 500);
    }
});
ensureStore();
server.listen(PORT, "127.0.0.1", () => {
    const store = readStore();
    console.log(`Servidor rodando em http://127.0.0.1:${PORT}`);
    console.log(`Admin padrão: ${store.admin.email}`);
    if (!process.env.ADMIN_PASSWORD) {
        console.log("Senha admin padrão: admin123");
    }
});
