import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const ventas = await prisma.venta.findMany({ orderBy: { fecha: 'desc' } })
  return NextResponse.json(ventas)
}

export async function POST(req: NextRequest) {
  const data = await req.json()
  const venta = await prisma.venta.create({
    data: { ...data, fecha: new Date(data.fecha) },
  })
  return NextResponse.json(venta, { status: 201 })
}
