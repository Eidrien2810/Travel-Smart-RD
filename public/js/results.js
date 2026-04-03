document.addEventListener('DOMContentLoaded', () => {
  // Obtener datos del localStorage
  const formDataJSON = localStorage.getItem('formData')
  
  if (!formDataJSON) {
    // Si no hay datos, mostrar mensaje de error
    document.getElementById('results-content').innerHTML = `
      <div class="error-message">
        <p>No se encontraron datos del formulario. Por favor, completa el formulario nuevamente.</p>
      </div>
    `
    return
  }
  
  const { formState, formObjectState } = JSON.parse(formDataJSON)
  
  // Crear HTML con los resultados
  const resultsHTML = `
    <div class="results-section">
      <h2>Información Personal</h2>
      <div class="form-row">
        <div class="form-field">
          <label>Nombre</label>
          <div class="value">${formState.name || 'No especificado'}</div>
        </div>
        <div class="form-field">
          <label>Apellido</label>
          <div class="value">${formState.lastname || 'No especificado'}</div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-field">
          <label>Edad</label>
          <div class="value">${formState.age || 'No especificado'}</div>
        </div>
      </div>
    </div>

    <div class="results-section">
      <h2>Información del Viaje</h2>
      <div class="form-row">
        <div class="form-field">
          <label>País de Origen</label>
          <div class="value">${formState.paisDeOrigen || 'No especificado'}</div>
        </div>
        <div class="form-field">
          <label>País de Destino</label>
          <div class="value">${formState.paisDeDestino || 'No especificado'}</div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-field">
          <label>Estado/Provincia de Destino</label>
          <div class="value">${formState.estadoDeDestino || 'No especificado'}</div>
        </div>
        <div class="form-field">
          <label>Ciudad de Destino</label>
          <div class="value">${formState.ciudadDeDestino || 'No especificado'}</div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-field">
          <label>Fecha de Viaje</label>
          <div class="value">${formState.fechaDeViaje || 'No especificado'}</div>
        </div>
        <div class="form-field">
          <label>Tipo de Viaje</label>
          <div class="value">${formState.tipoDeViaje || 'No especificado'}</div>
        </div>
      </div>
    </div>

    <div class="results-section">
      <h2>Detalles Adicionales</h2>
      <div class="form-row">
        <div class="form-field">
          <label>Presupuesto</label>
          <div class="value">$${formState.presupuesto || '0'}</div>
        </div>
        <div class="form-field">
          <label>Servicio Cercano Preferido</label>
          <div class="value">${formState.serviciosCercanos || 'No especificado'}</div>
        </div>
      </div>
      <div class="form-row full">
        <div class="form-field">
          <label>Ubicación Actual</label>
          <div class="value">${formState.ubicacionActual || 'No especificado'}</div>
        </div>
      </div>
    </div>

    <div class="results-section">
      <h2>Datos en Formato JSON</h2>
      <details>
        <summary style="cursor: pointer; color: #3498db; font-weight: bold;">Ver datos completos del formulario</summary>
        <pre style="background-color: #ecf0f1; padding: 15px; border-radius: 4px; overflow-x: auto; margin-top: 10px;">${JSON.stringify({ formState, formObjectState }, null, 2)}</pre>
      </details>
    </div>
  `
  
  document.getElementById('results-content').innerHTML = resultsHTML
})

function confirmarViaje() {
  // Aquí puedes agregar lógica para confirmar el viaje
  // Por ejemplo, enviar los datos al servidor
  const formDataJSON = localStorage.getItem('formData')
  
  if (formDataJSON) {
    const { formState, formObjectState } = JSON.parse(formDataJSON)
    
    // Ejemplo: Enviar datos al servidor
    console.log('Viaje confirmado con datos:', { formState, formObjectState })
    
    // Opcionalmente, limpiar localStorage
    // localStorage.removeItem('formData')
    
    alert('¡Viaje confirmado! Gracias por usar Travel Smart RD.')
  }
}
