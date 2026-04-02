;`use strict`
import { $slide } from './slides.js'
import { slideInfoList } from './slideInfoList.js'

const $carrousel = document.querySelector('#slides')
let folderPath = '../public/img/'
const slideState = {
  current_index: 0,
  isDragging: false,
  startPos: 0,
  currentTranslate: 0,
  prevTranslate: 0,
  animationID: 0
}

function setSlideRating($starParent, rating) {
  $starParent.innerHTML = ''
  for (let i = 0; i < rating; i++) {
    const $starIcon = document.createElement('span')
    $starIcon.className = 'material-symbols-outlined'
    $starIcon.textContent = 'star'
    $starParent.append($starIcon)
  }
}

// Establecer las imagenes iniciales
document.addEventListener('DOMContentLoaded', (e) => {
  for (let i = 0; i < slideInfoList.length; i++) {
    const $slideCopia = $slide.cloneNode(true)
    if (i == 0){
      $slideCopia.classList.add('firstSlide')
    } 
    if (i == slideInfoList.length - 1) {
      $slideCopia.classList.add('lastSlide')
    }
    const slide = slideInfoList[i]
    // invocar funcion que establece la valoracion en estrellas.
    const $rating = $slideCopia.querySelector('.stars')
    setSlideRating($rating, slide.rating)

    // cambiar la imagen
    const imagePath = folderPath + slide.imageName
    setSlideBackgroundImage($slideCopia, imagePath)

    // cambiar el texto de la descripcion
    const $description = $slideCopia.querySelector('.description')
    $description.textContent = slide.desc

    // cambiar el texto de el autor del testimonio
    const $testimonial_author = $slideCopia.querySelector(
      '.testimonial__author',
    )
    $testimonial_author.textContent = '— ' + slide.author

    // cambiar el texto de la posicion o trabajo del testimonio
    const $testimonial_position = $slideCopia.querySelector(
      '.testimonial__position',
    )
    $testimonial_position.textContent = slide.location

    $carrousel.append($slideCopia)
  }
})

function setSlideBackgroundImage(slide, urlPath) {
  slide.style.backgroundImage = `linear-gradient(to top, rgba(0, 0, 0, 0.9), transparent), url(${urlPath})`
}

function moveNextSlide(carrousel, index) {
  if (index < 0) {
    index = 0
  }
  index = index % slideInfoList.length
  slideState.current_index = index
  console.log(index)
  carrousel.style.transform = `translateX(${-index * 100}%)`
}
// moveNextSlide($carrousel, 0)

let miliseconds = 4000
let intervalId = setInterval(() => {
  let { current_index } = slideState
  // console.log(current_index)
  moveNextSlide($carrousel, current_index)
  current_index++
  slideState.current_index = current_index
}, miliseconds)

$carrousel.addEventListener('mouseenter', (e) => {
  clearInterval(intervalId)
})
$carrousel.addEventListener('mouseleave', (e) => {
  intervalId = setInterval(() => {
    let { current_index } = slideState
    moveNextSlide($carrousel, current_index)
    current_index++
    slideState.current_index = current_index
  }, miliseconds)
})

// moveNextSlide($carrousel, 0)
// cuando la imagen se esta moviendo, el controls debe de estar desabilitado.
/* 
1. debe de haber una forma de dragear la diapositiva, 

2. en el caso de que se haga draggeo el setinterval se desactiva. 

3. calcular los limites

4. si esta entre 0-49% se devuelva, sino (50-100%) que siga

*/

$carrousel.addEventListener('pointerdown', dragStart);
$carrousel.addEventListener('pointermove', dragMove);
$carrousel.addEventListener('pointerup', dragEnd);
$carrousel.addEventListener('pointerleave', dragEnd);

function dragStart(e) {
  slideState.isDragging = true;
  slideState.startPos = e.clientX; // Guarda dónde empezó el clic
  
  // Detenemos el intervalo automático y la transición de CSS para que el drag sea instantáneo
  clearInterval(intervalId);
  $carrousel.style.transition = 'none';
  
  // Evita comportamientos por defecto como arrastrar la imagen
  e.preventDefault();
}

function dragMove(e) {
  if (!slideState.isDragging) return;
  
  const currentPosition = e.clientX;
  const diff = currentPosition - slideState.startPos;
  
  // Calculamos el desplazamiento actual basándonos en el índice
  const move = (-slideState.current_index * $carrousel.offsetWidth) + diff;
  $carrousel.style.transform = `translateX(${move}px)`;
  
}

function dragEnd() {
  if (!slideState.isDragging) return;
  slideState.isDragging = false;
  
  // Calculamos cuántos píxeles se movió
  const movedBy = (slideState.current_index * -100) - (parseInt($carrousel.style.transform.replace('translateX(', '')) / $carrousel.offsetWidth * 100);
  
  // Lógica de umbral (Threshold): Si movió más del 20%, cambiamos de slide
  if (movedBy > 20) moveNextSlide($carrousel, slideState.current_index + 1);
  else if (movedBy < -20) moveNextSlide($carrousel, slideState.current_index - 1);
  else moveNextSlide($carrousel, slideState.current_index); // Volver al actual
  
  // Reactivamos la transición suave
  $carrousel.style.transition = 'transform 0.5s ease-in-out';
  
  // Reiniciamos el autoplay si lo deseas
  // startAutoplay();
}