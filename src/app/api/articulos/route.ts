import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const articulos = await prisma.articulo.findMany({
    orderBy: { nombre: 'asc' },
    include: { proveedor: true },
  })
  return NextResponse.json(articulos)
}

export async function POST(req: NextRequest) {
  const data = await req.json()
  const articulo = await prisma.articulo.create({
    data,
    include: { proveedor: true },
  })
  return NextResponse.json(articulo, { status: 201 })
}
