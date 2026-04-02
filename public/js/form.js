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
  ciudadDeDestino: '',
  ubicacionActual: '',
  serviciosCercanos: '',
}

const validationState = {
  name: {
    isValid: null,
    msg: '',
  },
  lastname: {
    isValid: null,
    msg: '',
  }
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

const $selectPaisDeOrigen = document.getElementById('form__select--homeCountry')
const $selectPaisDeDestino = document.getElementById(
  'form__select--destinationCountry',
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
      const { name } = pais
      opt.value = name
      opt.textContent = name
      $select.appendChild(opt)
    })
    console.log(countries)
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





document.addEventListener('change', (e) => {
  let value = e.target.value
  let id = e.target.id

  if (e.target.tagName === 'INPUT' && e.target.type === 'text') {
    if (id === 'form__input--name') {
      const validation = validateNameInput(value, 'nombre')
      validationState.name.isValid = validation.ok
      validationState.name.msg = validation.msg
      if (!validation.ok) {
        console.error(validation.msg)
      }
    }
    
    if (id === 'form__input--lastname'){
      const validation = validateNameInput(value, 'apellido')
      validationState.lastname.isValid = validation.ok
      validationState.lastname.msg = validation.msg
      if (!validation.ok) {
        console.error(validation.msg)
      }
    }
    console.log(value)
  }
})

$inputNombre.addEventListener('invalid', function (e) {
  if (this.validity.valueMissing) {
    this.setCustomValidity(validationState.name.msg)
  }
})
$inputNombre.addEventListener('input', function (e) {
  this.setCustomValidity('') // Resetea el mensaje para permitir el envío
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
window.addEventListener('beforeunload', (e) => {
  e.preventDefault()
  e.returnValue = ''
})
/* 
    oninvalid="this.setCustomValidity('¡Oye! Este campo es obligatorio')" 
  oninput="this.setCustomValidity('')">
*/
