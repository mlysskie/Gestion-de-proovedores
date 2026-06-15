import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const alertas = await prisma.alerta.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json(alertas)
}

export async function PUT(req: NextRequest) {
  const { id } = await req.json()
  const alerta = await prisma.alerta.update({ where: { id }, data: { leida: true } })
  return NextResponse.json(alerta)
}
