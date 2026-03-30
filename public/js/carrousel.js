;`use strict`
import { $slide } from './slides.js'
import { slideInfoList } from './slideInfoList.js'

const $carrousel = document.querySelector('#slides')
console.log($carrousel)
let folderPath = '../public/img/'
const slideState = {
  index: 0,
  path: `${folderPath}El-nacional.jpg`,
}

function setSlideRating($starParent, rating) {
  console.log('antes del for', $starParent, $starParent.children, rating)
  $starParent.innerHTML = ''
  for (let i = 0; i < rating; i++) {
    const $starIcon = document.createElement('span')
    $starIcon.className = 'material-symbols-outlined'
    $starIcon.textContent = 'star'
    $starParent.append($starIcon)
  }
  console.log('despues del for', $starParent, $starParent.children)
}

// Establecer las imagenes iniciales
document.addEventListener('DOMContentLoaded', (e) => {
  for (let i = 0; i < slideInfoList.length; i++) {
    const $slideCopia = $slide.cloneNode(true)
    const slide = slideInfoList[i]
    // invocar funcion que establece la valoracion en estrellas.
    const $rating = $slideCopia.querySelector('.stars')
    setSlideRating($rating, slide.rating)

    // cambiar la imagen
    const imagePath = folderPath + slide.imageName
    setSlideBackgroundImage($slideCopia, imagePath)
    console.log(`i = ${i}, imagen: ${imagePath}`)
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
console.log($carrousel.children)
console.log(slideInfoList, slideInfoList.length)

function setSlideBackgroundImage(slide, urlPath) {
  slide.style.backgroundImage = `linear-gradient(to top, rgba(0, 0, 0, 0.9), transparent), url(${urlPath})`
}

/*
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
}) */
// setInterval(() => GetNextSlide(), 4000)
