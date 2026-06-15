import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const proveedor = await prisma.proveedor.findUnique({
    where: { id: params.id },
    include: { compras: { include: { items: true } }, articulos: true },
  })
  if (!proveedor) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(proveedor)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const data = await req.json()
  const proveedor = await prisma.proveedor.update({ where: { id: params.id }, data })
  return NextResponse.json(proveedor)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.proveedor.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
