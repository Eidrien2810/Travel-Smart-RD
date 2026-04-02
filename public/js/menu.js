`use strict`

const $menuIcon = document.querySelector('.menu')
const $closeIcon = document.querySelector('.close')
const $banner = document.querySelector('.banner')

document.addEventListener('click', (e) => {
  if (e.target.classList.contains('menu')){
    $closeIcon.style.display = 'block'
    $menuIcon.style.display = 'none'
    $banner.style.transform = `translateX(0)`
  }
  if (e.target.classList.contains('close')){
    $menuIcon.style.display = 'block'
    $closeIcon.style.display = 'none'
    $banner.style.transform = `translateX(-100%)`
  }
})