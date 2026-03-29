`use strict`

const $carrousel = document.querySelector('#slides')
let folderPath = "../public/img/"
const slideState = {
  index: 0,
  path: `${folderPath}El-nacional.jpg`
}
const imagesList = [
  "El-nacional.jpg",
  "Bravo.jpg",
  "carrefour.jpg",
  "jumbo.jpg",
  "la-sirena.jpeg",
  "ole.webp",
  "PriceSmart.jpg",
]


const textList = [
  {
    desc: 'Gracias a esta empresa descubrí destinos que jamás habría considerado. Todo el itinerario estuvo perfectamente organizado y sin estrés.',
    author: 'María López',
    position: 'Diseñadora gráfica'
  },
  {
    desc: 'La atención fue increíble desde el primer contacto. Me recomendaron un viaje a medida que superó todas mis expectativas.',
    author: 'Carlos Fernández',
    position: 'Ingeniero civil'
  },
  {
    desc: 'Nunca había viajado con tanta tranquilidad. Cada detalle estaba cuidado y las recomendaciones fueron acertadas al 100%.',
    author: 'Laura Méndez',
    position: 'Emprendedora'
  },
  {
    desc: 'El equipo entendió exactamente lo que buscaba. Fue una experiencia única que definitivamente repetiré.',
    author: 'Andrés Castillo',
    position: 'Fotógrafo'
  },
  {
    desc: 'Excelente servicio. Me ayudaron a ahorrar tiempo y dinero con recomendaciones precisas y bien pensadas.',
    author: 'Sofía Ramírez',
    position: 'Consultora de marketing'
  },
  {
    desc: 'Todo el viaje fue impecable. Desde los vuelos hasta las actividades, todo estaba perfectamente coordinado.',
    author: 'Javier Torres',
    position: 'Abogado'
  },
  {
    desc: 'Me encantó la personalización del servicio. Sentí que el viaje fue diseñado exclusivamente para mí.',
    author: 'Valentina Cruz',
    position: 'Arquitecta'
  },
  {
    desc: 'Gracias a sus recomendaciones viví experiencias auténticas que no aparecen en las guías tradicionales.',
    author: 'Diego Herrera',
    position: 'Chef'
  },
  {
    desc: 'Muy profesionales y atentos. Siempre estuvieron disponibles para resolver cualquier duda durante el viaje.',
    author: 'Paula Gómez',
    position: 'Psicóloga'
  },
  {
    desc: 'Una experiencia inolvidable. Recomiendo totalmente este servicio a cualquiera que quiera viajar sin preocupaciones.',
    author: 'Ricardo Navarro',
    position: 'Empresario'
  }
]

// Establecer las imagenes iniciales 
document.addEventListener('DOMContentLoaded', (e) => {
  console.log($carrousel.querySelectorAll('.slide'))
  $carrousel.querySelectorAll('.slide').forEach(
    (element, index) => {
    if (element.className.includes('active')){
      slideState.index = index
    }
    setSlideBackgroundImage(element, folderPath + imagesList[index])
    setTestimonialText(element, index)
  })
})
function setSlideBackgroundImage(slide, urlPath) {
  slide.style.backgroundImage = `linear-gradient(to top, rgba(0, 0, 0, 0.9), transparent), url(${urlPath})`;
}
function setTestimonialText(slide, index){
  const $description = slide.querySelector('.description')
  const $testimonial_author = slide.querySelector('.testimonial__author')
  const $testimonial_position = slide.querySelector('.testimonial__position')
  $description.innerText = textList[index].desc
  $testimonial_author.innerText = '— ' + textList[index].author
  $testimonial_position.innerText = textList[index].position
}
function GetNextSlide(){
  console.log('inice inicial: ' + slideState.index)
  if (slideState.index + 1 >= imagesList.length){
    slideState.index = 0
  } else {
    slideState.index = slideState.index + 1
  }
  let currentIndex = slideState.index
  console.log('inice cuando se hace click en next: ' + slideState.index)
  document.querySelector('.prev').style.zIndex = 10
  document.querySelector('.next').style.zIndex = 20
  $carrousel.querySelectorAll('.slide').forEach((element, index) => {
    if (element.classList.contains('active')){
      element.classList.remove('active')
      element.classList.add('prev')
      return
    } 
    if (element.classList.contains('next')) {
      element.classList.remove('next')
      element.classList.add('active')
      return
    }
    if (element.classList.contains('prev')) {
      element.classList.remove('prev')
      element.classList.add('next')
      setSlideBackgroundImage(element, folderPath + imagesList[currentIndex])
      return
    }
  })
}
function GetPrevSlide(){
  console.log('inice inicial: ' + slideState.index)
  if (slideState.index - 1 < 0){
    slideState.index = imagesList.length - 1
  } else {
    slideState.index = slideState.index - 1
  }
  let currentIndex = slideState.index;
  console.log('inice cuando se hace click en prev: ' + slideState.index)
  document.querySelector('.next').style.zIndex = 10
  document.querySelector('.prev').style.zIndex = 20
  $carrousel.querySelectorAll('.slide').forEach((element, index) => {
    if (element.classList.contains('active')){
      element.classList.remove('active')
      element.classList.add('next')
      return
    } 
    if (element.classList.contains('next')) {
      element.classList.remove('next')
      element.classList.add('prev')
      setSlideBackgroundImage(element, folderPath + imagesList[currentIndex])
      return
    }
    if (element.classList.contains('prev')) {
      element.classList.remove('prev')
      element.classList.add('active')
      return
    }
  })
}

const $controls = document.querySelector('.controls');

document.addEventListener('click', (e) => {
  if(e.target.id == "next"){
    GetNextSlide()
  }
  if(e.target.id == "prev"){
    GetPrevSlide()
  }
})
setInterval(() => GetNextSlide(), 4000)