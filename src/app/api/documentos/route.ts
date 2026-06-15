import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const docs = await prisma.documento.findMany({
    orderBy: { createdAt: 'desc' },
    include: { proveedor: true },
  })
  return NextResponse.json(docs)
}

export async function POST(req: NextRequest) {
  const data = await req.json()
  const doc = await prisma.documento.create({
    data: {
      nombre: data.nombre || '',
      tipo: data.tipo || '',
      url: data.url || '#',
      proveedor_id: data.proveedor_id || null,
    },
    include: { proveedor: true },
  })
  return NextResponse.json(doc, { status: 201 })
}
