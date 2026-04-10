import { CONFIG } from '../../config/config.js'
import { validateNameInput } from './validation.js'

console.log('=== form.js loaded ===')
console.log('CONFIG:', CONFIG)

const $form = document.querySelector('#form')

const formState = {
  name: '',
  lastname: '',
  age: 18,
  paisDeOrigen: '',
  paisDeDestino: '',
  presupuesto: 0,
  tipoDeViaje: '',
  fechaDeViaje: '',
  estadoDeDestino: '',
  ciudadDeDestino: '',
  ubicacionActual: '',
  serviciosCercanos: '',
}
const formObjectState = {
  paisDeDestino: {},
  paisDeOrigen: {},
  estadoDeDestino: {},
  ciudadDeDestino: {},
}
function setFormObjectState(newState) {
  for (const key in formObjectState) {
    if (!Object.hasOwn(newState, key)) continue
    formObjectState[key] = newState[key]
  }
}

function setFormState(newState) {
  for (const key in formState) {
    if (!Object.hasOwn(newState, key)) continue
    formState[key] = newState[key]
  }
}

function resetForm($formElement) {
  const formList = Array.from($formElement.elements).filter(
    (el) => el.tagName === 'INPUT',
  )
  formList.forEach((input) => {
    input.value = ''
  })
}
// invocar esta funcion en el evento beforeunload del window y quitar esta linea despues
// resetForm($form)

const validationState = {
  name: {
    isValid: null,
    msg: '',
  },
  lastname: {
    isValid: null,
    msg: '',
  },
}
const apiReuse = {
  countries: {},
  states: {},
  cities: {},
}

const $inputNombre = document.getElementById('form__input--name')
const $inputApellido = document.getElementById('form__input--lastname')

document.addEventListener('DOMContentLoaded', (e) => {
  console.log('=== DOM Content Loaded ===')
  // Cargar países
  cargarPaises($selectPaisDeOrigen)
  cargarPaises($selectPaisDeDestino)

  // Obtener referencias a elementos del formulario
  const $inputAge = document.getElementById('form__input--age')
  const $inputPresupuesto = document.getElementById('form__input--presupuesto')
  const $selectTravelType = document.getElementById('form__select--travelType')
  const $inputTravelDate = document.getElementById('form__input--travelDate')
  const $selectNearbyServices = document.getElementById(
    'form__select--nearbyServices',
  )
  const $inputLat = document.getElementById('lat')
  const $inputLng = document.getElementById('lng')

  console.log('Age element:', $inputAge ? 'found' : 'NOT FOUND')
  console.log('Presupuesto element:', $inputPresupuesto ? 'found' : 'NOT FOUND')
  console.log('Travel Type element:', $selectTravelType ? 'found' : 'NOT FOUND')
  console.log('Travel Date element:', $inputTravelDate ? 'found' : 'NOT FOUND')
  console.log(
    'Nearby Services element:',
    $selectNearbyServices ? 'found' : 'NOT FOUND',
  )

  // Event listeners específicos para cada campo
  if ($inputAge) {
    $inputAge.addEventListener('input', (e) => {
      console.log('>>> Age input event fired, value:', e.target.value)
      setFormState({ ...formState, age: parseInt(e.target.value, 10) || 18 })
      console.log('Age updated:', formState.age)
    })
  }

  if ($inputPresupuesto) {
    $inputPresupuesto.addEventListener('input', (e) => {
      console.log('>>> Presupuesto input event fired, value:', e.target.value)
      setFormState({
        ...formState,
        presupuesto: parseInt(e.target.value, 10) || 0,
      })
      console.log('Presupuesto updated:', formState.presupuesto)
    })
  }

  if ($selectTravelType) {
    $selectTravelType.addEventListener('change', (e) => {
      console.log('>>> Travel Type change event fired, value:', e.target.value)
      setFormState({ ...formState, tipoDeViaje: e.target.value })
      console.log('Travel type updated:', formState.tipoDeViaje)
    })
  }

  if ($inputTravelDate) {
    $inputTravelDate.addEventListener('input', (e) => {
      console.log('>>> Travel Date input event fired, value:', e.target.value)
      setFormState({ ...formState, fechaDeViaje: e.target.value })
      console.log('Travel date updated:', formState.fechaDeViaje)
    })
  }

  if ($selectNearbyServices) {
    $selectNearbyServices.addEventListener('change', (e) => {
      console.log(
        '>>> Nearby Services change event fired, value:',
        e.target.value,
      )
      setFormState({ ...formState, serviciosCercanos: e.target.value })
      console.log('Nearby services updated:', formState.serviciosCercanos)
    })
  }

  console.log('=== All listeners initialized successfully ===')

  // Monitorear cambios en la ubicación del mapa
  setInterval(() => {
    if ($inputLat && $inputLng && $inputLat.value && $inputLng.value) {
      const location = `${$inputLat.value}, ${$inputLng.value}`
      if (formState.ubicacionActual !== location) {
        setFormState({ ...formState, ubicacionActual: location })
        console.log('Location updated:', formState.ubicacionActual)
      }
    }
  }, 500)
})

$form.addEventListener('submit', async (e) => {
  console.log('Submit event fired!')
  e.preventDefault()

  // Validar que todos los campos requeridos estén llenos
  const allInputs = Array.from($form.elements)
  const requiredFields = allInputs.filter((el) => el.required)

  console.log('Total required fields:', requiredFields.length)

  let allFieldsValid = true
  const emptyFields = []

  requiredFields.forEach((field) => {
    const fieldName = field.id || field.name || 'unknown'
    console.log(`Checking ${fieldName}: "${field.value}"`)
    if (!field.value || field.value.trim() === '') {
      allFieldsValid = false
      emptyFields.push(fieldName)
      field.classList.add('error')
      console.log(`Field ${fieldName} is empty!`)
    } else {
      field.classList.remove('error')
    }
  })

  // Validar nombre y apellido específicamente
  console.log('Name valid:', validationState.name.isValid)
  console.log('Lastname valid:', validationState.lastname.isValid)

  if (!validationState.name.isValid || !validationState.lastname.isValid) {
    allFieldsValid = false
    if (!validationState.name.isValid) emptyFields.push('Nombre (validación)')
    if (!validationState.lastname.isValid)
      emptyFields.push('Apellido (validación)')
  }

  console.log('All fields valid:', allFieldsValid)
  console.log('Empty fields:', emptyFields)

  if (allFieldsValid) {
    /*     console.log('Form is valid! Preparing to redirect...')
    // Guardar formState en localStorage
    const dataToSave = {
      formState,
      formObjectState
    }
    console.log('Data to save:', dataToSave)
    localStorage.setItem('formData', JSON.stringify(dataToSave))
    
    console.log('Data saved to localStorage. Redirecting now...')
    // Redirigir a results.html
    window.location.href = '/views/results.html' */

    if (allFieldsValid) {
      // 1. Mostrar estado de carga (opcional pero recomendado)
      const btnSubmit = $form.querySelector('button[type="submit"]')
      const textoOriginal = btnSubmit.textContent
      btnSubmit.textContent = 'Analizando viaje...'
      btnSubmit.disabled = true

      try {
        // 2. Enviar datos al backend propio
        const response = await fetch('/api/travel/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: formState.name,
            edad: formState.age,
            paisOrigen: formState.paisDeOrigen,
            paisDestino: formState.paisDeDestino,
            presupuesto: formState.presupuesto,
            tipoViaje: formState.tipoDeViaje,
            ciudadDestino: formState.ciudadDeDestino,
          }),
        })

        if (!response.ok) throw new Error('Error en el servidor')

        const analisisResult = await response.json()

        const $lat = document.getElementById('lat')
        const $lng = document.getElementById('lng')
        const lat = parseFloat($lat?.value)
        const lng = parseFloat($lng?.value)
        const inputPayload = {
          ...formState,
          ...(Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : {}),
        }

        // 3. Guardar resultado + input (incl. coordenadas del mapa para Overpass en results)
        sessionStorage.setItem(
          'travelAnalysis',
          JSON.stringify({
            input: inputPayload,
            output: analisisResult,
          }),
        )
        
        // 4. Redirigir
        window.location.href = '/views/results.html'
      } catch (error) {
        console.log(formState)
        console.error('Error:', error)
        alert('Hubo un problema al procesar tu viaje. Intenta nuevamente.')
      } finally {
        btnSubmit.textContent = textoOriginal
        btnSubmit.disabled = false
      }
    }
  } else {
    console.log('Form validation failed')
    const fieldList = emptyFields.join('\n- ')
    alert(`Por favor completa estos campos:\n- ${fieldList}`)
  }
})

// selects
const $selectPaisDeOrigen = document.getElementById('form__select--homeCountry')
const $selectPaisDeDestino = document.getElementById(
  'form__select--destinationCountry',
)
const $selectEstadoDeDestino = document.getElementById(
  'form__select--destinationState',
)
const $selectCiudadDeDestino = document.getElementById(
  'form__select--destinationCity',
)

async function cargarPaises($select) {
  $select.disabled = true
  $select.innerHTML = '<option>Cargando paises...</option>'

  try {
    const response = await fetch(
      'https://api.countrystatecity.in/v1/countries',
      {
        headers: { 'X-CSCAPI-KEY': CONFIG.COUNTRY_STATE_CITY_APIKEY },
      },
    )
    const countries = await response.json()

    $select.innerHTML =
      '<option value="" disabled selected hidden>Selecciona un pais</option>'
    countries.forEach((pais) => {
      const opt = document.createElement('option')
      const { name, iso2 } = pais
      opt.value = name
      opt.textContent = name
      opt.dataset.countryCode = iso2
      $select.appendChild(opt)
    })
    apiReuse.countries = await countries
    // Mi objetivo es almacenar todos los paises para luego insertar el objeto del pais de destino y el pasi de origen en sus respectivos atributos formObjectState
  } catch (error) {
    // 3. ESTADO RECHAZADO: Manejamos el error
    console.error('Error al cargar:', error)
    $select.innerHTML = '<option>Error al cargar paises</option>'
  } finally {
    // ESTE BLOQUE SIEMPRE SE EJECUTA (al final de todo)
    // 4. Rehabilitamos el $select
    $select.disabled = false
  }
}
// establezco un mensaje personalizado a los inputs requeridos que sean invalidos.
document.addEventListener('DOMContentLoaded', () => {
  $inputNombre.addEventListener('invalid', function (e) {
    if (this.validity.valueMissing) {
      this.setCustomValidity(validationState.name.msg)
    }
  })
  // Resetea el mensaje para permitir el envío
  $inputNombre.addEventListener('input', function (e) {
    this.setCustomValidity('')
  })
})

document.addEventListener('change', (e) => {
  let { value, id, tagName, type } = e.target
  if (id === 'form__input--name') {
    const validation = validateNameInput(value, 'nombre')
    validationState.name.isValid = validation.ok
    validationState.name.msg = validation.msg
    if (!validation.ok) {
      console.error(validation.msg)
    } else {
      setFormState({ ...formState, name: value })
    }
  }
  if (id === 'form__input--lastname') {
    const validation = validateNameInput(value, 'apellido')
    validationState.lastname.isValid = validation.ok
    validationState.lastname.msg = validation.msg
    if (!validation.ok) {
      console.error(validation.msg)
    } else {
      setFormState({ ...formState, lastname: value })
    }
  }
  if (id === 'form__select--homeCountry') {
    const $selectedOpt = e.target.options[e.target.selectedIndex]
    let countryCode = $selectedOpt.dataset.countryCode

    setFormState({ ...formState, paisDeOrigen: $selectedOpt.value })

    const homeCountry = apiReuse.countries.filter(
      (country) => country.iso2 === countryCode,
    )
    setFormObjectState({ ...formObjectState, paisDeOrigen: homeCountry[0] })
  }
  if (id === 'form__select--destinationCountry') {
    const $selectedOpt = e.target.options[e.target.selectedIndex]
    let countryCode = $selectedOpt.dataset.countryCode
    // invoco la carga del estado,
    cargarEstados($selectEstadoDeDestino, countryCode)
    setFormState({ ...formState, paisDeDestino: $selectedOpt.value })

    const destinationCountry = apiReuse.countries.filter(
      (country) => country.iso2 === countryCode,
    )
    setFormObjectState({
      ...formObjectState,
      paisDeDestino: destinationCountry[0],
    })
  }
  if (id === 'form__select--destinationState') {
    const $selectedOpt = e.target.options[e.target.selectedIndex]
    let { stateCode, countryCode } = $selectedOpt.dataset
    // invoco la carga de la ciudades
    cargarCiudades($selectCiudadDeDestino, countryCode, stateCode)
    setFormState({ ...formState, estadoDeDestino: $selectedOpt.value })
    const destinationState = apiReuse.states.filter(
      (state) => state.iso2 === stateCode,
    )
    setFormObjectState({
      ...formObjectState,
      estadoDeDestino: destinationState[0],
    })
  }
  if (id === 'form__select--destinationCity') {
    const $selectedOpt = e.target.options[e.target.selectedIndex]
    setFormState({ ...formState, ciudadDeDestino: $selectedOpt.value })

    const destinationCity = apiReuse.cities.find(
      (city) => city.name === $selectedOpt.value,
    )
    setFormObjectState({
      ...formObjectState,
      ciudadDeDestino: destinationCity || {},
    })

    const destinationState = formObjectState.estadoDeDestino || {}
    const latState = parseFloat(destinationState.latitude)
    const lngState = parseFloat(destinationState.longitude)

    const latCity = destinationCity ? parseFloat(destinationCity.latitude) : NaN
    const lngCity = destinationCity
      ? parseFloat(destinationCity.longitude)
      : NaN

    // Redirige el mapa. Prioriza estado/provincia. Si no tiene coordenadas, usa ciudad si dispone.
    if (
      !Number.isNaN(latState) &&
      !Number.isNaN(lngState) &&
      window.travelSmartMap
    ) {
      window.travelSmartMap.centrarEn(latState, lngState, 10)
    } else if (
      !Number.isNaN(latCity) &&
      !Number.isNaN(lngCity) &&
      window.travelSmartMap
    ) {
      window.travelSmartMap.centrarEn(latCity, lngCity, 12)
    } else {
      console.warn(
        'No hay coordenadas de estado/ciudad disponibles para centrar el mapa',
      )
    }
  }

  console.log(formState)
  console.log(formObjectState)
})

/* 
    oninvalid="this.setCustomValidity('¡Oye! Este campo es obligatorio')" 
  oninput="this.setCustomValidity('')">
*/

async function cargarEstados($select, countryCode) {
  console.log(countryCode, $select)
  $select.disabled = true
  $select.innerHTML = '<option>Cargando estados...</option>'
  try {
    const response = await fetch(
      `https://api.countrystatecity.in/v1/countries/${countryCode}/states`,
      {
        headers: { 'X-CSCAPI-KEY': CONFIG.COUNTRY_STATE_CITY_APIKEY },
      },
    )
    const states = await response.json()
    apiReuse.states = await states
    console.log(states)
    $select.innerHTML =
      '<option value="" disabled selected hidden>Selecciona un estado o provincia</option>'

    states.forEach((estado) => {
      const opt = document.createElement('option')
      const { name, iso2, country_code } = estado
      opt.value = name
      opt.textContent = name

      opt.dataset.stateCode = iso2
      opt.dataset.countryCode = country_code
      $select.appendChild(opt)
    })
  } catch (error) {
    console.error('Error al cargar:', error)
    $select.innerHTML = '<option>Error al cargar paises</option>'
  } finally {
    $select.disabled = false
  }
}
// Editar esta funcion igual que cargarEstados e invocarla cuando se seleccione el estado de destino
async function cargarCiudades($select, countryCode, stateCode) {
  console.log(countryCode, stateCode, $select)
  $select.disabled = true
  $select.innerHTML = '<option>Cargando ciudades...</option>'
  try {
    const response = await fetch(
      `https://api.countrystatecity.in/v1/countries/${countryCode}/states/${stateCode}/cities`,
      {
        headers: { 'X-CSCAPI-KEY': CONFIG.COUNTRY_STATE_CITY_APIKEY },
      },
    )
    const cities = await response.json()
    apiReuse.cities = await cities

    console.log(cities)
    $select.innerHTML =
      '<option value="" disabled selected hidden>Selecciona una ciudad</option>'

    cities.forEach((ciudad) => {
      const opt = document.createElement('option')
      const { name, iso2 } = ciudad
      opt.value = name
      opt.textContent = name

      opt.dataset.cityCode = iso2
      $select.appendChild(opt)
    })
  } catch (error) {
    console.error('Error al cargar:', error)
    $select.innerHTML = '<option>Error al cargar las ciudades</option>'
  } finally {
    $select.disabled = false
  }
}
