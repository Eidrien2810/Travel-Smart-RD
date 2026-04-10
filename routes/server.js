import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.disable('x-powered-by')

// Servir archivos estáticos con headers correctos
app.use('/public', express.static(path.join(__dirname, '../public'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.css')) {
      res.setHeader('Content-Type', 'text/css; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
    } else if (filePath.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
    } else {
      res.setHeader('Cache-Control', 'public, max-age=31536000')
    }
    res.setHeader('X-Content-Type-Options', 'nosniff')
  }
}))

// Servir archivos de configuración
app.use('/config', express.static(path.join(__dirname, '../config'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
    }
    res.setHeader('X-Content-Type-Options', 'nosniff')
  }
}))

app.use(express.json())

const PORT = process.env.PORT ?? 1234

const FRANKFURTER_LATEST = 'https://api.frankfurter.dev/v1/latest'

async function frankfurterRate(fromCur, toCur) {
  if (fromCur === toCur) return 1
  const url = `${FRANKFURTER_LATEST}?from=${encodeURIComponent(fromCur)}&to=${encodeURIComponent(toCur)}`
  const res = await fetch(url, { redirect: 'follow' })
  if (!res.ok) return null
  const d = await res.json()
  if (d.message === 'not found' || d.rates?.[toCur] == null) return null
  return Number(d.rates[toCur])
}

async function openErRate(fromCur, toCur) {
  if (fromCur === toCur) return 1
  const url = `https://open.er-api.com/v6/latest/${encodeURIComponent(fromCur)}`
  const res = await fetch(url, { redirect: 'follow' })
  if (!res.ok) return null
  const d = await res.json()
  if (d.result !== 'success' || d.rates?.[toCur] == null) return null
  return Number(d.rates[toCur])
}

async function crossRate(fromC, toC) {
  let r = await frankfurterRate(fromC, toC)
  if (r != null) return r
  r = await openErRate(fromC, toC)
  if (r != null) return r
  for (const pivot of ['USD', 'EUR']) {
    if (pivot === fromC || pivot === toC) continue
    const a = (await frankfurterRate(fromC, pivot)) ?? (await openErRate(fromC, pivot))
    const b = (await frankfurterRate(pivot, toC)) ?? (await openErRate(pivot, toC))
    if (a != null && b != null) return a * b
  }
  return null
}

async function convertCurrencyServer(amount, from, to) {
  const n = Number(amount) || 0
  const fromC = String(from || 'USD').toUpperCase()
  const toC = String(to || 'USD').toUpperCase()
  if (fromC === toC) return { monto: n.toFixed(2), ok: true }

  const rate = await crossRate(fromC, toC)
  if (rate == null) return { monto: n.toFixed(2), ok: false }
  return { monto: (n * rate).toFixed(2), ok: true }
}

app.get('/api/currency/convert', async (req, res) => {
  try {
    const amount = req.query.amount
    const from = req.query.from
    const to = req.query.to
    const result = await convertCurrencyServer(amount, from, to)
    res.json({ ...result, from: String(from || 'USD').toUpperCase(), to: String(to || 'USD').toUpperCase() })
  } catch (e) {
    console.error('currency convert:', e)
    res.status(502).json({ monto: '0.00', ok: false, error: 'Servicio de conversión no disponible' })
  }
})

// CSP Headers
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self' https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://unpkg.com; script-src 'self' 'unsafe-inline' https://kit.fontawesome.com https://unpkg.com; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https:;"
  )
  next()
})
app.post('/api/travel/analyze', (req, res) => {
    try {
        const {
            nombre,
            presupuesto,
            tipoViaje,
            temperatura,
            clima,
            monedaOrigen,
            monedaDestino,
            paisOrigen,
            paisDestino,
            ciudadDestino,
            edad,
        } = req.body

        const budgetNum = Number(presupuesto) || 0
        let nivelPresupuesto = 'Bajo'
        if (budgetNum >= 1500 && budgetNum <= 5000) nivelPresupuesto = 'Medio'
        else if (budgetNum > 5000) nivelPresupuesto = 'Alto'

        let perfil = 'Viajero Indefinido'
        const tipoStr = (tipoViaje || '').toLowerCase()

        if (tipoStr.includes('turismo')) {
            perfil = nivelPresupuesto === 'Alto' ? 'Turista de Lujo' : 'Explorador Estándar'
        } else if (tipoStr.includes('negocio')) {
            perfil = 'Viajero Ejecutivo'
        } else if (tipoStr.includes('estudio')) {
            perfil = 'Estudiante / Académico'
        } else {
            perfil = 'Viajero General'
        }

        const mo = (monedaOrigen || '').toUpperCase()
        const md = (monedaDestino || '').toUpperCase()
        const mismoPais =
            paisOrigen &&
            paisDestino &&
            String(paisOrigen).toLowerCase() === String(paisDestino).toLowerCase()

        // Motor de consejos (clima, moneda, perfil, presupuesto y viaje internacional)
        const consejos = []

        if (temperatura !== null && temperatura !== undefined && !Number.isNaN(Number(temperatura))) {
            const t = Number(temperatura)
            if (t <= 12) {
                consejos.push(
                    `El clima estará frío (${t}°C). Lleva abrigo, gorro y capas que puedas quitar si entras en locales calefactados.`,
                )
            } else if (t > 12 && t < 25) {
                consejos.push(
                    `Clima fresco a templado (${t}°C). Una chaqueta ligera y ropa transpirable suele ser la combinación ideal.`,
                )
            } else {
                consejos.push(
                    `Se espera clima cálido (${t}°C). Hidrátate, usa protector solar y procura ropa clara y fresca.`,
                )
            }
        }

        const cl = (clima || '').toLowerCase()
        if (cl.includes('lluv') || cl.includes('rain') || cl.includes('chubasc') || cl.includes('llovizn')) {
            consejos.push(
                'Hay probabilidad de lluvia en el pronóstico. Lleva paraguas plegable o impermeable y calzado que no resbale.',
            )
        }
        if (cl.includes('nieve')) {
            consejos.push('Condiciones invernales: revisa el calzado antideslizante y el estado de carreteras o vuelos.')
        }
        if (cl.includes('tormenta')) {
            consejos.push('Posible actividad eléctrica: evita zonas abiertas altas y sigue alertas locales.')
        }

        if (md && mo && mo !== md) {
            consejos.push(
                `Pagas en ${mo} en origen y en destino usarás ${md}. Compara tasas en banco local frente a tu banco de casa y evita el cambio en el primer cajero del aeropuerto si la comisión es alta.`,
            )
        } else if (md && md !== 'USD' && md !== 'DOP') {
            consejos.push(
                `La moneda local es ${md}. Lleva algo de efectivo inicial y una tarjeta sin comisión internacional si es posible.`,
            )
        }

        if (!mismoPais && paisOrigen && paisDestino) {
            consejos.push(
                `Viajas de ${paisOrigen} a ${paisDestino}: revisa vigencia del pasaporte (muchas rutas exigen al menos 6 meses), visados y seguro de viaje antes de reservar actividades no reembolsables.`,
            )
        }

        if (ciudadDestino) {
            consejos.push(
                `En ${ciudadDestino}, descarga mapas offline, anota la dirección del alojamiento en el idioma local y guarda copia digital de reservas y documentos.`,
            )
        }

        const edadNum = Number(edad)
        if (!Number.isNaN(edadNum) && edadNum < 26) {
            consejos.push(
                'Si eres estudiante o joven viajero, pregunta por descuentos ISIC o tarifas reducidas en museos y transporte.',
            )
        }
        if (!Number.isNaN(edadNum) && edadNum >= 60) {
            consejos.push(
                'Prioriza traslados con menos escaleras, confirma asistencia en el aeropuerto si la necesitas y lleva medicación en el equipaje de mano.',
            )
        }

        if (tipoStr.includes('turismo')) {
            consejos.push(
                'Turismo: reserva entradas populares con antelación, alterna días intensos con descanso y prueba comida local en mercados o zonas frecuentadas por residentes.',
            )
        }
        if (tipoStr.includes('negocio')) {
            consejos.push(
                'Negocios: llega un día antes si hay reuniones críticas, lleva adaptador de corriente y backup de presentaciones sin depender solo del Wi‑Fi del hotel.',
            )
        }
        if (tipoStr.includes('estudio')) {
            consejos.push(
                'Estudio: organiza permisos de estancia, contactos del centro educativo y presupuesto mensual fijo aparte del boleto aéreo.',
            )
        }

        if (nivelPresupuesto === 'Bajo') {
            consejos.push(
                'Presupuesto ajustado: usa transporte público, apps de comida local con ofertas y evita restaurantes solo en zonas muy turísticas.',
            )
        }
        if (nivelPresupuesto === 'Medio') {
            consejos.push(
                'Presupuesto medio: reserva alojamiento con cocina algunas noches para equilibrar gastos y reserva una o dos experiencias premium que más te importen.',
            )
        }
        if (nivelPresupuesto === 'Alto') {
            consejos.push(
                'Presupuesto amplio: aún así compara paquetes (traslados privados vs. taxi app) y revisa políticas de cancelación en tours de lujo.',
            )
        }

        consejos.push(
            'Lleva copia en la nube de pasaporte y seguro médico; comparte tu itinerario con alguien de confianza y revisa roaming o eSIM antes de salir.',
        )

        // Formateo y respuesta del servicio
        res.status(200).json({
            perfil: perfil,
            presupuestoNivel: nivelPresupuesto,
            consejos: consejos.length > 0 ? consejos : ['Prepárate bien y revisa tus documentos antes del vuelo.'],
            resumen: `${nombre || 'Usuario'}, hemos analizado tu viaje de ${tipoViaje || 'aventura'} basándonos en tu presupuesto y las condiciones de destino.`,
        })

    } catch (error) {
        console.error("Error crítico en Web Service:", error);
        res.status(500).json({ error: "Fallo en la lógica de procesamiento interno." });
    }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../views/homepage.html'))
})

app.get('/views/:page', (req, res) => {
  const page = req.params.page
  res.sendFile(path.join(__dirname, `../views/${page}`))
})
app.listen(PORT, () => {
  console.log(`server listening on port http://localhost:${PORT}`)
})
