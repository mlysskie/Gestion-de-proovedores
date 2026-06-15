import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const facturas = await prisma.facturaAfip.findMany({ orderBy: { fecha: 'desc' } })
  return NextResponse.json(facturas)
}

export async function POST(req: NextRequest) {
  const data = await req.json()
  const factura = await prisma.facturaAfip.create({
    data: { ...data, fecha: new Date(data.fecha) },
  })
  return NextResponse.json(factura, { status: 201 })
}
