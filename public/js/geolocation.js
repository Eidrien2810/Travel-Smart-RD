document.addEventListener('DOMContentLoaded', () => {
  const defaultCoords = { lat: 40.4167, lng: -3.7037 }

  const mapContainer = document.getElementById('map')
  const latInput = document.getElementById('lat')
  const lngInput = document.getElementById('lng')

  if (!mapContainer) {
    console.error('Geolocation: No existe el contenedor de mapa con id="map"')
    return
  }
  if (!latInput || !lngInput) {
    console.error(
      'Geolocation: No existen los inputs ocultos id="lat" y/o id="lng"',
    )
  }

  const map = L.map('map').setView([defaultCoords.lat, defaultCoords.lng], 13)

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map)

  const marker = L.marker([defaultCoords.lat, defaultCoords.lng], {
    draggable: true,
  }).addTo(map)

  function actualizarInputs(lat, lng) {
    if (latInput) latInput.value = Number(lat).toFixed(6)
    if (lngInput) lngInput.value = Number(lng).toFixed(6)
  }

  function ajustarPosicion(lat, lng, zoom = 15) {
    map.setView([lat, lng], zoom)
    marker.setLatLng([lat, lng])
    actualizarInputs(lat, lng)
  }

  // Exponer una función global simple, para que otros scripts (form.js) puedan redirigir el mapa
  window.travelSmartMap = {
    centrarEn: (lat, lng, zoom = 13) => {
      if (typeof lat !== 'number' || typeof lng !== 'number') {
        console.warn('travelSmartMap.centrarEn: coordenadas no válidas')
        return
      }
      ajustarPosicion(lat, lng, zoom)
    },
    getPosition: () => {
      return marker.getLatLng()
    },
  }

  function handleLocationError(error) {
    let message = 'Geolocation: Error desconocido.'

    if (error && error.code) {
      switch (error.code) {
        case error.PERMISSION_DENIED:
          message = 'Geolocation: Permiso denegado por el usuario.'
          break
        case error.POSITION_UNAVAILABLE:
          message = 'Geolocation: Posición no disponible.'
          break
        case error.TIMEOUT:
          message = 'Geolocation: Tiempo de espera agotado.'
          break
        default:
          message = `Geolocation: Error ${error.code}: ${error.message || ''}`
      }
    } else if (typeof error === 'string') {
      message = `Geolocation: ${error}`
    }

    console.warn(message)
    ajustarPosicion(defaultCoords.lat, defaultCoords.lng, 13)
  }

  if (!('geolocation' in navigator)) {
    handleLocationError(
      'La API de geolocalización no está disponible en este navegador.',
    )
  } else {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        if (typeof latitude === 'number' && typeof longitude === 'number') {
          ajustarPosicion(latitude, longitude)
        } else {
          handleLocationError('Datos de coordenadas inválidos.')
        }
      },
      (error) => {
        handleLocationError(error)
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    )
  }

  marker.on('dragend', function () {
    const position = marker.getLatLng()
    actualizarInputs(position.lat, position.lng)
  })

  map.on('click', function (e) {
    const { lat, lng } = e.latlng
    marker.setLatLng([lat, lng])
    actualizarInputs(lat, lng)
  })

  // Inicializar valores en caso de que geolocalización falle después del tiempo de espera
  actualizarInputs(defaultCoords.lat, defaultCoords.lng)
})
