import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Admin user
  const hashedPassword = await bcrypt.hash('admin123', 10)
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
      name: 'Administrador',
      role: 'admin',
    },
  })

  // Proveedores
  const prov1 = await prisma.proveedor.create({
    data: {
      nombre: 'Distribuidora García',
      razon_social: 'García e Hijos SRL',
      cuit: '30-71234567-8',
      telefono: '011-4567-8901',
      whatsapp: '1145678901',
      email: 'ventas@garcia.com.ar',
      direccion: 'Av. San Martín 1234, CABA',
      contacto_principal: 'Carlos García',
      observaciones: 'Proveedor principal de lácteos',
    },
  })

  const prov2 = await prisma.proveedor.create({
    data: {
      nombre: 'Importadora Del Sur',
      razon_social: 'Del Sur SA',
      cuit: '30-65432198-7',
      telefono: '011-3456-7890',
      email: 'contacto@delsur.com.ar',
      direccion: 'Calle Florida 567, Buenos Aires',
      contacto_principal: 'Ana Martínez',
      observaciones: 'Productos importados',
    },
  })

  const prov3 = await prisma.proveedor.create({
    data: {
      nombre: 'Mayorista Nación',
      razon_social: 'Nación Mayorista SRL',
      cuit: '30-78901234-5',
      telefono: '011-2345-6789',
      email: 'pedidos@nacionmayorista.com',
      direccion: 'Ruta 3 Km 45, La Matanza',
      contacto_principal: 'Roberto López',
    },
  })

  const prov4 = await prisma.proveedor.create({
    data: {
      nombre: 'Frigorífico El Paraíso',
      razon_social: 'El Paraíso SA',
      cuit: '30-56789012-3',
      telefono: '011-9876-5432',
      email: 'ventas@elparaiso.com.ar',
      contacto_principal: 'María González',
    },
  })

  const prov5 = await prisma.proveedor.create({
    data: {
      nombre: 'Bebidas Premium',
      razon_social: 'Premium Bebidas SRL',
      cuit: '30-34567890-1',
      telefono: '011-1234-5678',
      email: 'info@premiumbebidas.com',
      contacto_principal: 'José Fernández',
    },
  })

  // Artículos
  await prisma.articulo.create({
    data: {
      nombre: 'Leche Entera 1L',
      categoria: 'Lácteos',
      marca: 'La Serenísima',
      codigo_interno: 'LAC001',
      proveedor_id: prov1.id,
      ultimo_precio_compra: 180,
      precio_venta: 250,
    },
  })

  await prisma.articulo.create({
    data: {
      nombre: 'Aceite Girasol 1.5L',
      categoria: 'Aceites',
      marca: 'Cocinero',
      codigo_interno: 'ACE001',
      proveedor_id: prov3.id,
      ultimo_precio_compra: 420,
      precio_venta: 580,
    },
  })

  await prisma.articulo.create({
    data: {
      nombre: 'Arroz Largo Fino 1kg',
      categoria: 'Secos',
      marca: 'Molinos',
      codigo_interno: 'ARR001',
      proveedor_id: prov3.id,
      ultimo_precio_compra: 280,
      precio_venta: 390,
    },
  })

  await prisma.articulo.create({
    data: {
      nombre: 'Coca Cola 2.25L',
      categoria: 'Bebidas',
      marca: 'Coca Cola',
      codigo_interno: 'BEB001',
      proveedor_id: prov5.id,
      ultimo_precio_compra: 380,
      precio_venta: 520,
    },
  })

  await prisma.articulo.create({
    data: {
      nombre: 'Carne Picada Común 1kg',
      categoria: 'Carnes',
      marca: 'Sin marca',
      codigo_interno: 'CAR001',
      proveedor_id: prov4.id,
      ultimo_precio_compra: 1200,
      precio_venta: 1650,
    },
  })

  // Compras
  const now = new Date()
  const compra1 = await prisma.compra.create({
    data: {
      fecha: new Date(now.getFullYear(), now.getMonth(), 5),
      proveedor_id: prov1.id,
      numero_factura: 'A-0001-00012345',
      tipo_comprobante: 'Factura A',
      forma_pago: 'Transferencia',
      importe_total: 45000,
      iva: 9450,
      observaciones: 'Compra mensual de lácteos',
      items: {
        create: [
          { articulo: 'Leche Entera 1L', cantidad: 100, precio_unitario: 180, precio_total: 18000 },
          { articulo: 'Yogur Natural', cantidad: 50, precio_unitario: 280, precio_total: 14000 },
          { articulo: 'Queso Cremoso', cantidad: 20, precio_unitario: 650, precio_total: 13000 },
        ],
      },
    },
  })

  await prisma.compra.create({
    data: {
      fecha: new Date(now.getFullYear(), now.getMonth(), 8),
      proveedor_id: prov3.id,
      numero_factura: 'B-0001-00005678',
      tipo_comprobante: 'Factura B',
      forma_pago: 'Efectivo',
      importe_total: 32000,
      iva: 0,
      items: {
        create: [
          { articulo: 'Arroz Largo Fino 1kg', cantidad: 50, precio_unitario: 280, precio_total: 14000 },
          { articulo: 'Aceite Girasol 1.5L', cantidad: 30, precio_unitario: 420, precio_total: 12600 },
          { articulo: 'Fideos Spaghetti 500g', cantidad: 40, precio_unitario: 135, precio_total: 5400 },
        ],
      },
    },
  })

  await prisma.compra.create({
    data: {
      fecha: new Date(now.getFullYear(), now.getMonth(), 12),
      proveedor_id: prov5.id,
      numero_factura: 'A-0002-00009876',
      tipo_comprobante: 'Factura A',
      forma_pago: 'Cheque',
      importe_total: 58000,
      iva: 12180,
      items: {
        create: [
          { articulo: 'Coca Cola 2.25L', cantidad: 60, precio_unitario: 380, precio_total: 22800 },
          { articulo: 'Sprite 1.5L', cantidad: 40, precio_unitario: 320, precio_total: 12800 },
          { articulo: 'Agua Mineral 1.5L', cantidad: 80, precio_unitario: 150, precio_total: 12000 },
          { articulo: 'Jugo Cepita 1L', cantidad: 50, precio_unitario: 200, precio_total: 10000 },
        ],
      },
    },
  })

  await prisma.compra.create({
    data: {
      fecha: new Date(now.getFullYear(), now.getMonth() - 1, 15),
      proveedor_id: prov4.id,
      numero_factura: 'C-0001-00001234',
      tipo_comprobante: 'Factura C',
      forma_pago: 'Efectivo',
      importe_total: 28000,
      iva: 0,
      items: {
        create: [
          { articulo: 'Carne Picada 1kg', cantidad: 10, precio_unitario: 1200, precio_total: 12000 },
          { articulo: 'Pollo Entero', cantidad: 8, precio_unitario: 2000, precio_total: 16000 },
        ],
      },
    },
  })

  await prisma.compra.create({
    data: {
      fecha: new Date(now.getFullYear(), now.getMonth() - 1, 22),
      proveedor_id: prov2.id,
      numero_factura: 'A-0003-00007654',
      tipo_comprobante: 'Factura A',
      forma_pago: 'Transferencia',
      importe_total: 75000,
      iva: 15750,
      items: {
        create: [
          { articulo: 'Shampoo Pantene', cantidad: 30, precio_unitario: 850, precio_total: 25500 },
          { articulo: 'Jabón Dove x3', cantidad: 40, precio_unitario: 650, precio_total: 26000 },
          { articulo: 'Desodorante Axe', cantidad: 35, precio_unitario: 680, precio_total: 23800 },
        ],
      },
    },
  })

  // Ventas (últimos 3 meses)
  const mediosPago = ['efectivo', 'transferencia', 'debito', 'credito', 'mercado_pago']
  for (let m = 0; m < 3; m++) {
    for (let d = 1; d <= 7; d++) {
      await prisma.venta.create({
        data: {
          fecha: new Date(now.getFullYear(), now.getMonth() - m, d * 4),
          monto: Math.round((Math.random() * 80000 + 20000) * 100) / 100,
          medio_pago: mediosPago[Math.floor(Math.random() * mediosPago.length)],
          observaciones: m === 0 ? 'Venta del día' : undefined,
        },
      })
    }
  }

  // Gastos
  await prisma.gasto.create({
    data: {
      fecha: new Date(now.getFullYear(), now.getMonth(), 1),
      categoria: 'Servicios',
      descripcion: 'Luz - EDESUR',
      monto: 12500,
    },
  })
  await prisma.gasto.create({
    data: {
      fecha: new Date(now.getFullYear(), now.getMonth(), 2),
      categoria: 'Servicios',
      descripcion: 'Gas - Metrogas',
      monto: 8300,
    },
  })
  await prisma.gasto.create({
    data: {
      fecha: new Date(now.getFullYear(), now.getMonth(), 3),
      categoria: 'Alquiler',
      descripcion: 'Alquiler local comercial',
      monto: 85000,
    },
  })
  await prisma.gasto.create({
    data: {
      fecha: new Date(now.getFullYear(), now.getMonth(), 5),
      categoria: 'Personal',
      descripcion: 'Sueldos empleados',
      monto: 150000,
    },
  })
  await prisma.gasto.create({
    data: {
      fecha: new Date(now.getFullYear(), now.getMonth(), 10),
      categoria: 'Mantenimiento',
      descripcion: 'Reparación heladera',
      monto: 25000,
    },
  })

  // AFIP Facturas
  await prisma.facturaAfip.create({
    data: {
      tipo: 'factura_compra',
      numero: 'A-0001-00012345',
      fecha: new Date(now.getFullYear(), now.getMonth(), 5),
      monto: 45000,
      iva: 9450,
      proveedor: 'Distribuidora García',
    },
  })
  await prisma.facturaAfip.create({
    data: {
      tipo: 'factura_venta',
      numero: 'B-0001-00000001',
      fecha: new Date(now.getFullYear(), now.getMonth(), 6),
      monto: 15000,
      iva: 0,
      cliente: 'Consumidor Final',
    },
  })
  await prisma.facturaAfip.create({
    data: {
      tipo: 'factura_compra',
      numero: 'A-0002-00009876',
      fecha: new Date(now.getFullYear(), now.getMonth(), 12),
      monto: 58000,
      iva: 12180,
      proveedor: 'Bebidas Premium',
    },
  })

  // Alertas
  await prisma.alerta.create({
    data: {
      tipo: 'advertencia',
      titulo: 'Factura pendiente',
      descripcion: 'La compra del 08/06 no tiene factura cargada.',
      leida: false,
    },
  })
  await prisma.alerta.create({
    data: {
      tipo: 'info',
      titulo: 'Proveedor sin actividad',
      descripcion: 'Importadora Del Sur no registra compras en los últimos 30 días.',
      leida: false,
    },
  })
  await prisma.alerta.create({
    data: {
      tipo: 'error',
      titulo: 'Documentación faltante',
      descripcion: 'Mayorista Nación no tiene constancia de CUIT cargada.',
      leida: true,
    },
  })

  console.log('✅ Seed completado exitosamente')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
