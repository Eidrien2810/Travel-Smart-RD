import { CONFIG } from '../../config/config.js'
import { validateNameInput } from './validation.js'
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
  cargarPaises($selectPaisDeOrigen)
  cargarPaises($selectPaisDeDestino)
})

$form.addEventListener('submit', (e) => {
  e.preventDefault()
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
$inputNombre.addEventListener('invalid', function (e) {
  if (this.validity.valueMissing) {
    this.setCustomValidity(validationState.name.msg)
  }
})
// Resetea el mensaje para permitir el envío
$inputNombre.addEventListener('input', function (e) {
  this.setCustomValidity('')
})

const $button = document.getElementById('form__button')
$button.addEventListener('click', (e) => {
  if (!validationState.name.isValid) {
    $inputNombre.value = ''
  }

  if (!validationState.lastname.isValid) {
    $inputApellido.value = ''
  }
})
// recordar habilitar esto al final y resetear el formulario al aceptar
/* window.addEventListener('beforeunload', (e) => {
  e.preventDefault()
  e.returnValue = ''
}) */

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
      (country) => country.iso2 === countryCode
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
      (state) => state.iso2 === stateCode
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
      (city) => city.name === $selectedOpt.value
    )
    setFormObjectState({
      ...formObjectState,
      ciudadDeDestino: destinationCity || {},
    })

    const destinationState = formObjectState.estadoDeDestino || {}
    const latState = parseFloat(destinationState.latitude)
    const lngState = parseFloat(destinationState.longitude)

    const latCity = destinationCity ? parseFloat(destinationCity.latitude) : NaN
    const lngCity = destinationCity ? parseFloat(destinationCity.longitude) : NaN

    // Redirige el mapa. Prioriza estado/provincia. Si no tiene coordenadas, usa ciudad si dispone.
    if (!Number.isNaN(latState) && !Number.isNaN(lngState) && window.travelSmartMap) {
      window.travelSmartMap.centrarEn(latState, lngState, 10)
    } else if (!Number.isNaN(latCity) && !Number.isNaN(lngCity) && window.travelSmartMap) {
      window.travelSmartMap.centrarEn(latCity, lngCity, 12)
    } else {
      console.warn('No hay coordenadas de estado/ciudad disponibles para centrar el mapa')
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
