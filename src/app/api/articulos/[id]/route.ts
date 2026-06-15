import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const data = await req.json()
  const articulo = await prisma.articulo.update({
    where: { id: params.id },
    data,
    include: { proveedor: true },
  })
  return NextResponse.json(articulo)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.articulo.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
