import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const compras = await prisma.compra.findMany({
    orderBy: { fecha: 'desc' },
    include: { proveedor: true, items: true },
  })
  return NextResponse.json(compras)
}

export async function POST(req: NextRequest) {
  const { items, ...data } = await req.json()
  const compra = await prisma.compra.create({
    data: {
      ...data,
      fecha: new Date(data.fecha),
      items: { create: items || [] },
    },
    include: { proveedor: true, items: true },
  })
  return NextResponse.json(compra, { status: 201 })
}
