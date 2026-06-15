import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const gastos = await prisma.gasto.findMany({ orderBy: { fecha: 'desc' } })
  return NextResponse.json(gastos)
}

export async function POST(req: NextRequest) {
  const data = await req.json()
  const gasto = await prisma.gasto.create({
    data: { ...data, fecha: new Date(data.fecha) },
  })
  return NextResponse.json(gasto, { status: 201 })
}
