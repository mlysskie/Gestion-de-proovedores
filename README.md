# Multiventas Lucho - Sistema de Gestión

Sistema de control financiero y proveedores para Multiventas Lucho.

## Stack
- Next.js 14 + TypeScript + Tailwind CSS
- Prisma ORM + SQLite
- NextAuth.js

## Setup
```bash
cp .env.local.example .env.local
npm install
npx prisma db push
npx prisma db seed
npm run dev
```

## Credenciales
- Usuario: `admin`
- Contraseña: `admin123`
