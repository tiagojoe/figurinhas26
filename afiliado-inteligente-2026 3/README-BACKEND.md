# Backend Node + TypeScript

O projeto agora roda com backend em `Node + TypeScript`, sem depender de `PHP` ou `MySQL`.

## Como iniciar

```bash
cd /Users/tiagoviniciusjoe/Documents/Codex/2026-04-20-files-mentioned-by-the-user-openclaude/afiliado-inteligente-2026
npm run build
npm run start
```

O servidor sobe em:

```text
http://127.0.0.1:4317
```

## Credenciais iniciais

Se você não passar variáveis de ambiente, o sistema cria um admin padrão:

```text
E-mail: admin@afiliado.local
Senha: admin123
```

Para trocar antes da primeira inicialização:

```bash
ADMIN_EMAIL=voce@dominio.com ADMIN_PASSWORD=suaSenha npm run start
```

## Persistência

Os dados ficam salvos em:

```text
storage/app-db.json
```

Esse arquivo guarda:
- admin
- usuários liberados por você
- links afiliados
- coleções marcadas
- perfil público
- ranking

## Rotas principais

- `GET /`
- `GET /login`
- `GET /admin`
- `GET /app`
- `GET /shared`
- `POST /api/login`
- `POST /api/logout`
- `GET /api/session`
- `GET/POST /api/admin-users`
- `POST /api/admin-user-status`
- `GET/POST /api/affiliate-links`
- `GET/POST /api/collection`
- `GET/POST /api/profile`
- `GET /api/public-collection?slug=...`
- `GET /api/leaderboard`
