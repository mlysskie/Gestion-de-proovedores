import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const proveedores = await prisma.proveedor.findMany({
    orderBy: { nombre: 'asc' },
    include: { _count: { select: { compras: true } } },
  })
  return NextResponse.json(proveedores)
}

export async function POST(req: NextRequest) {
  const data = await req.json()
  const proveedor = await prisma.proveedor.create({ data })
  return NextResponse.json(proveedor, { status: 201 })
}
