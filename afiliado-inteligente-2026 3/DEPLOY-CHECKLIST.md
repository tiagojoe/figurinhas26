# Deploy Checklist

## O que usar

Use a pasta `afiliado-inteligente-2026` com:

- Node.js
- TypeScript já compilado com `npm run build`

## Antes de iniciar

1. Entre na pasta do projeto
2. Rode `npm run build`
3. Rode `npm run start`
4. Abra `http://127.0.0.1:4317`

## Credenciais iniciais

- Admin padrão: `admin@afiliado.local`
- Senha padrão: `admin123`

Se quiser trocar antes de subir o servidor:

```bash
ADMIN_EMAIL=voce@dominio.com ADMIN_PASSWORD=suaSenha npm run start
```

## URLs principais

- `/admin`: painel do dono
- `/login`: entrada dos clientes
- `/app`: checklist autenticado
- `/shared?slug=...`: coleção compartilhada

## Fluxo de uso

1. Você entra em `/admin`
2. Cria/libera usuários
3. Salva links afiliados
4. O cliente entra por `/login`
5. Marca figurinhas em `/app`
6. Compartilha a coleção via `/shared`

## Persistência

Os dados ficam em:

`storage/app-db.json`

## Observação

Se a logo não aparecer, coloque o arquivo:

`logo-afiliado-inteligente.png`

dentro da pasta raiz do projeto.
