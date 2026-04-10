/** Open-Meteo (sin API key): códigos WMO → texto en español */
function descripcionClimaWmo(code) {
    const c = Number(code);
    if (c === 0 || c === 1) return 'Despejado o casi despejado';
    if (c === 2) return 'Parcialmente nublado';
    if (c === 3) return 'Nublado';
    if (c >= 45 && c <= 48) return 'Niebla';
    if (c >= 51 && c <= 57) return 'Llovizna';
    if (c >= 61 && c <= 67) return 'Lluvia';
    if (c >= 71 && c <= 77) return 'Nieve';
    if (c >= 80 && c <= 82) return 'Chubascos';
    if (c >= 95 && c <= 99) return 'Tormenta eléctrica';
    return 'Condición atmosférica variable';
}

async function climaPorCiudad(ciudad, paisDestino) {
    if (!ciudad && !paisDestino) return null;
    const q = encodeURIComponent([ciudad, paisDestino].filter(Boolean).join(', '));
    const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${q}&count=10&language=es`,
    );
    if (!geoRes.ok) return null;
    const geo = await geoRes.json();
    const results = geo.results;
    if (!results?.length) return null;
    const match =
        results.find(
            (r) =>
                paisDestino &&
                r.country &&
                r.country.toLowerCase() === String(paisDestino).toLowerCase(),
        ) || results[0];
    const { latitude, longitude } = match;
    const wxRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`,
    );
    if (!wxRes.ok) return null;
    const wx = await wxRes.json();
    const cw = wx.current_weather;
    if (!cw) return null;
    return {
        temperatura: cw.temperature,
        descripcion: descripcionClimaWmo(cw.weathercode),
    };
}

/** Conversión vía backend (Frankfurter no expone CORS fiable al navegador; www redirige con 301). */
async function convertirMoneda(cantidad, monedaOrigen, monedaDestino) {
    const from = String(monedaOrigen || 'USD').toUpperCase();
    const to = String(monedaDestino || 'USD').toUpperCase();
    const n = Number(cantidad) || 0;
    if (from === to) return { monto: n.toFixed(2), ok: true };

    const params = new URLSearchParams({
        amount: String(n),
        from,
        to,
    });
    const res = await fetch(`/api/currency/convert?${params}`);
    if (!res.ok) return { monto: n.toFixed(2), ok: false };
    const d = await res.json();
    return {
        monto: d.monto != null ? String(d.monto) : n.toFixed(2),
        ok: Boolean(d.ok),
    };
}

async function monedaDesdePais(nombrePais) {
    if (!nombrePais) return 'USD';
    const res = await fetch(
        `https://restcountries.com/v3.1/name/${encodeURIComponent(nombrePais)}`,
    );
    if (!res.ok) return 'USD';
    const list = await res.json();
    const c = Array.isArray(list) ? list[0] : list;
    if (!c?.currencies) return 'USD';
    return Object.keys(c.currencies)[0];
}

const OVERPASS_INTERPRETER = 'https://overpass-api.de/api/interpreter';
const OVERPASS_RADIUS_M = 2000;

/** Valor del select "servicios cercanos" → pares [clave OSM, valor OSM] */
const SERVICIO_TAGS = {
    supermercado: [
        ['shop', 'supermarket'],
        ['amenity', 'supermarket'],
    ],
    farmacia: [['amenity', 'pharmacy']],
    restaurante: [['amenity', 'restaurant']],
    banco: [['amenity', 'bank']],
};

const SERVICIO_LABEL = {
    supermercado: 'supermercados',
    farmacia: 'farmacias',
    restaurante: 'restaurantes',
    banco: 'bancos',
};

function escapeHtml(str) {
    if (str == null || str === '') return '';
    const d = document.createElement('div');
    d.textContent = String(str);
    return d.innerHTML;
}

function coordsDesdeFormState(fs) {
    const lat = Number(fs.lat);
    const lng = Number(fs.lng);
    if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
    const u = fs.ubicacionActual;
    if (typeof u === 'string' && u.includes(',')) {
        const parts = u.split(',').map((s) => parseFloat(String(s).trim()));
        if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
            return { lat: parts[0], lng: parts[1] };
        }
    }
    return null;
}

async function geocodificarCiudad(ciudad, paisDestino) {
    if (!ciudad && !paisDestino) return null;
    const q = encodeURIComponent([ciudad, paisDestino].filter(Boolean).join(', '));
    const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${q}&count=8&language=es`,
    );
    if (!geoRes.ok) return null;
    const geo = await geoRes.json();
    const results = geo.results;
    if (!results?.length) return null;
    const match =
        results.find(
            (r) =>
                paisDestino &&
                r.country &&
                r.country.toLowerCase() === String(paisDestino).toLowerCase(),
        ) || results[0];
    return { lat: match.latitude, lng: match.longitude };
}

function nombrePoiDesdeTags(tags) {
    if (!tags) return 'Sin nombre';
    return (
        tags.name ||
        tags['name:es'] ||
        tags['name:en'] ||
        tags.brand ||
        tags.operator ||
        'Sin nombre'
    );
}

function elementosOverpassAFeatures(elements) {
    const list = [];
    for (const el of elements || []) {
        if (el.type === 'node' && el.lat != null && el.lon != null) {
            list.push({ lat: el.lat, lon: el.lon, tags: el.tags || {} });
        } else if (
            (el.type === 'way' || el.type === 'relation') &&
            el.center?.lat != null &&
            el.center?.lon != null
        ) {
            list.push({ lat: el.center.lat, lon: el.center.lon, tags: el.tags || {} });
        }
    }
    return list;
}

function distanciaMetros(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

async function consultarOverpass(lat, lng, servicioKey) {
    const tagPairs = SERVICIO_TAGS[servicioKey];
    if (!tagPairs) return [];

    const lines = [];
    for (const [k, v] of tagPairs) {
        lines.push(`node["${k}"="${v}"](around:${OVERPASS_RADIUS_M},${lat},${lng});`);
        lines.push(`way["${k}"="${v}"](around:${OVERPASS_RADIUS_M},${lat},${lng});`);
    }

    const query = `[out:json][timeout:25];
(
${lines.join('\n')}
);
out center 25;`;

    const res = await fetch(OVERPASS_INTERPRETER, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: `data=${encodeURIComponent(query)}`,
    });

    if (!res.ok) throw new Error(`Overpass HTTP ${res.status}`);
    const data = await res.json();
    return elementosOverpassAFeatures(data.elements);
}

function renderMapaOverpass(containerId, centerLat, centerLng, pois) {
    if (typeof L === 'undefined') return null;

    const el = document.getElementById(containerId);
    if (!el) return null;
    el.innerHTML = '';

    const map = L.map(el).setView([centerLat, centerLng], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    L.marker([centerLat, centerLng], {
        title: 'Ubicación del formulario',
    })
        .addTo(map)
        .bindPopup('Ubicación indicada en el mapa del formulario');

    const group = L.layerGroup();
    for (const p of pois) {
        const name = nombrePoiDesdeTags(p.tags);
        const m = L.circleMarker([p.lat, p.lon], {
            radius: 7,
            color: '#00ff88',
            weight: 2,
            fillColor: '#1a2b3c',
            fillOpacity: 0.85,
        });
        m.bindPopup(`<strong>${escapeHtml(name)}</strong>`);
        m.addTo(group);
    }
    group.addTo(map);

    if (pois.length) {
        const bounds = L.latLngBounds([[centerLat, centerLng]]);
        pois.forEach((p) => bounds.extend([p.lat, p.lon]));
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
    }

    setTimeout(() => {
        try {
            map.invalidateSize();
        } catch {
            /* ignore */
        }
    }, 200);

    return map;
}

async function initSeccionOverpass(formState, countryData) {
    const section = document.getElementById('overpass-section');
    const intro = document.getElementById('overpass-intro');
    const listEl = document.getElementById('overpass-list');
    const mapEl = document.getElementById('overpass-map');
    if (!section || !intro || !listEl || !mapEl) return;

    const key = formState.serviciosCercanos;
    if (!key || !SERVICIO_TAGS[key]) {
        section.style.display = 'none';
        return;
    }

    section.style.display = 'block';
    listEl.innerHTML = '';
    mapEl.innerHTML = '';
    intro.textContent = 'Consultando OpenStreetMap (Overpass API)…';

    let coords = coordsDesdeFormState(formState);
    let notaUbicacion = 'Ubicación: punto del mapa en el formulario.';
    if (!coords) {
        const city = formState.ciudadDeDestino || countryData.capital;
        coords = await geocodificarCiudad(city, formState.paisDeDestino);
        notaUbicacion =
            'Ubicación aproximada por ciudad de destino (marca el mapa en el formulario la próxima vez para mayor precisión).';
    }

    if (!coords) {
        intro.textContent =
            'No se pudo determinar coordenadas. Marca tu posición en el mapa del formulario o confirma ciudad y país de destino.';
        return;
    }

    try {
        let pois = await consultarOverpass(coords.lat, coords.lng, key);
        pois = pois
            .map((p) => ({
                ...p,
                _d: distanciaMetros(coords.lat, coords.lng, p.lat, p.lon),
            }))
            .sort((a, b) => a._d - b._d);

        intro.textContent = `${notaUbicacion} Radio ~${OVERPASS_RADIUS_M / 1000} km · ${pois.length} ${SERVICIO_LABEL[key] || key} en OSM.`;

        if (!pois.length) {
            listEl.innerHTML =
                '<li>No hay resultados en esta categoría en la zona (OSM puede estar incompleto o sin puntos etiquetados cerca).</li>';
        } else {
            listEl.innerHTML = pois
                .slice(0, 25)
                .map((p) => {
                    const name = nombrePoiDesdeTags(p.tags);
                    const addr = [p.tags['addr:street'], p.tags['addr:housenumber']]
                        .filter(Boolean)
                        .join(' ');
                    const dist = Math.round(p._d);
                    const extra = addr
                        ? `<br><span>${escapeHtml(addr)} · ~${dist} m</span>`
                        : `<br><span>~${dist} m</span>`;
                    return `<li><strong>${escapeHtml(name)}</strong>${extra}</li>`;
                })
                .join('');
        }

        renderMapaOverpass('overpass-map', coords.lat, coords.lng, pois.slice(0, 25));
    } catch (err) {
        console.warn('Overpass:', err);
        intro.textContent =
            'No se pudo consultar Overpass (servicio ocupado, límite de uso o red). Intenta de nuevo en unos minutos.';
        listEl.innerHTML = '';
        mapEl.innerHTML = '';
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    const $loading = document.getElementById('loading-indicator');
    const $dashboard = document.getElementById('dashboard-content');
    const $resultsContent = document.getElementById('results-content');

    // form.js guarda en 'travelAnalysis' { input: formState, output: analisis }; legado: 'formData'
    const travelRaw = sessionStorage.getItem('travelAnalysis');
    const formDataRaw = sessionStorage.getItem('formData');

    let formState;
    let analysisFromSession = null;

    if (travelRaw) {
        try {
            const parsed = JSON.parse(travelRaw);
            formState = parsed.input;
            analysisFromSession = parsed.output ?? null;
        } catch {
            formState = null;
        }
    } else if (formDataRaw) {
        try {
            const parsed = JSON.parse(formDataRaw);
            formState = parsed.formState ?? parsed;
        } catch {
            formState = null;
        }
    }

    if (!formState || typeof formState !== 'object') {
        $resultsContent.innerHTML = `<div class="error-message"><h2>Error</h2><p>No hay datos de viaje. Regresa al formulario.</p></div>`;
        return;
    }

    let countryData = { moneda: 'USD', bandera: '', capital: formState.ciudadDeDestino || 'N/A' };
    let monedaOrigen = 'USD';
    let weatherData = { temperatura: null, descripcion: 'Clima no disponible' };
    let conversion = { total: String(formState.presupuesto), ok: true };

    try {
        // --- 2. APIs externas ---

        try {
            const res = await fetch(
                `https://restcountries.com/v3.1/name/${encodeURIComponent(formState.paisDeDestino)}`,
            );
            if (res.ok) {
                const [c] = await res.json();
                countryData.moneda = Object.keys(c.currencies)[0];
                countryData.bandera = c.flags.svg;
                countryData.capital = c.capital ? c.capital[0] : formState.ciudadDeDestino;
            }
        } catch (e) {
            console.warn('Fallo REST Countries (destino)', e);
        }

        try {
            monedaOrigen = await monedaDesdePais(formState.paisDeOrigen);
        } catch (e) {
            console.warn('Fallo moneda origen', e);
        }

        try {
            const conv = await convertirMoneda(
                formState.presupuesto,
                monedaOrigen,
                countryData.moneda,
            );
            conversion.total = conv.monto;
            conversion.ok = conv.ok;
        } catch (e) {
            console.error('Frankfurter:', e);
        }

        try {
            const city = formState.ciudadDeDestino || countryData.capital;
            const wx = await climaPorCiudad(city, formState.paisDeDestino);
            if (wx) {
                weatherData.temperatura = wx.temperatura;
                weatherData.descripcion = wx.descripcion;
            }
        } catch (e) {
            console.warn('Open-Meteo:', e);
        }

        // --- 3. SERVICIO WEB PROPIO (Backend Node.js) ---
        // Mapeo al contrato del servidor (formState usa name / tipoDeViaje, no nombre / tipoViaje)
        const analyzePayload = {
            nombre: formState.name,
            presupuesto: formState.presupuesto,
            tipoViaje: formState.tipoDeViaje,
            temperatura: weatherData.temperatura,
            clima: weatherData.descripcion,
            monedaOrigen,
            monedaDestino: countryData.moneda,
            paisOrigen: formState.paisDeOrigen,
            paisDestino: formState.paisDeDestino,
            ciudadDestino: formState.ciudadDeDestino,
            edad: formState.age,
        };

        let analysis = null;
        const resInternal = await fetch('/api/travel/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(analyzePayload),
        });
        if (resInternal.ok) {
            const data = await resInternal.json();
            if (data && data.resumen) analysis = data;
        }
        if (!analysis && analysisFromSession && analysisFromSession.resumen) {
            analysis = analysisFromSession;
        }
        if (!analysis) throw new Error('analyze failed');

        // --- 4. ACTUALIZACIÓN DEL DOM (Pintar la UI) ---
        if ($loading) $loading.classList.add('hidden');
        if ($dashboard) $dashboard.classList.remove('hidden');

        // Insertar datos en los contenedores específicos
        document.getElementById('travel-summary').textContent = analysis.resumen;
        document.getElementById('traveler-profile').textContent = analysis.perfil;
        
        document.getElementById('country-info').innerHTML = `
            <h3>Destino: ${formState.paisDeDestino}</h3>
            <img src="${countryData.bandera}" width="40" style="margin: 10px 0;">
            <p>Capital: ${countryData.capital}</p>
            <p>Moneda Local: ${countryData.moneda}</p>
        `;

        const tempTxt =
            weatherData.temperatura !== null && weatherData.temperatura !== undefined
                ? `${Number(weatherData.temperatura).toFixed(1)}°C`
                : '--';
        document.getElementById('weather-info').innerHTML = `
            <p><strong>Temperatura:</strong> ${tempTxt}</p>
            <p><strong>Condición:</strong> ${weatherData.descripcion}</p>
        `;

        const convNote = conversion.ok
            ? ''
            : '<p><em>No hay par directo en Frankfurter; muestra el mismo monto (revisa tasas manualmente).</em></p>';
        document.getElementById('currency-info').innerHTML = `
            <p><strong>Presupuesto (país de origen):</strong> ${formState.presupuesto} ${monedaOrigen}</p>
            <p><strong>Equivalente aprox. en destino:</strong> ${conversion.total} ${countryData.moneda}</p>
            ${convNote}
        `;

        const $tipsList = document.getElementById('travel-tips');
        const consejos = Array.isArray(analysis.consejos) ? analysis.consejos : [];
        $tipsList.innerHTML = consejos.map((tip) => `<li>${tip}</li>`).join('');

        await initSeccionOverpass(formState, countryData);
    } catch (error) {
        console.error("Fallo crítico:", error);
        $resultsContent.innerHTML = `<div class="error-message"><h2>Error</h2><p>No se pudo conectar con el servidor de análisis.</p></div>`;
    }
});