import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const data = await req.json()
  const factura = await prisma.facturaAfip.update({
    where: { id: params.id },
    data: { ...data, fecha: new Date(data.fecha) },
  })
  return NextResponse.json(factura)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.facturaAfip.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
