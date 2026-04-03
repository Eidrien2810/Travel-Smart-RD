export function validateNameInput(value, inputName) {
  const nombreRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{2,}(?:\s[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]{2,})*$/;
  if (!value || !value.trim()){
    return {
      msg: 'El valor del input esta vacio', 
      ok: false
    }
  }
  if (!nombreRegex.test(value)) {
    return {
      msg: `El ${inputName} tiene un formato invalido`, 
      ok: false
    }
  }
  return {
    msg: `El ${inputName} nombre es valido`,
    ok: true
  }
}

export function validateFormSelects($form){
  const $selectNodes = Array.from($form.elements).filter(el => el.tagName === 'SELECT')

  $selectNodes.forEach(select => {
    
  })
}