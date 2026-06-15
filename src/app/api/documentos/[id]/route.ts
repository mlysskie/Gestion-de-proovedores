import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const data = await req.json()
  const doc = await prisma.documento.update({
    where: { id: params.id },
    data: {
      nombre: data.nombre,
      tipo: data.tipo,
      url: data.url || '#',
      proveedor_id: data.proveedor_id || null,
    },
    include: { proveedor: true },
  })
  return NextResponse.json(doc)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.documento.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
