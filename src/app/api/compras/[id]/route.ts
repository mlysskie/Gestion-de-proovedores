import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const compra = await prisma.compra.findUnique({
    where: { id: params.id },
    include: { proveedor: true, items: true },
  })
  if (!compra) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(compra)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { items, ...data } = await req.json()
  const compra = await prisma.compra.update({
    where: { id: params.id },
    data: { ...data, fecha: new Date(data.fecha) },
    include: { proveedor: true, items: true },
  })
  return NextResponse.json(compra)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.compra.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
