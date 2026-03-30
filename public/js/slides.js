/* 
  Mi idea es que a traves de js, tener una arreglo de objetos, con todos los datos de las diapositivas. Las cuales se van a renderizar desde el domcontentloaded. La animacion en vez de solo ser 3 diapositivas de plantilla, mejor vamos a renderizar 10 o mas y cambiar el js de la animacion
*/

export const $slide = document.createElement('section')
$slide.className = 'slide'

const $carrousel_article = document.createElement('article')
$carrousel_article.className = 'carrousel__article'

const $stars = document.createElement('div')
$stars.className = 'stars'

for (let i = 0; i < 5; i++) {
  const $starIcon = document.createElement('span')
  $starIcon.className = 'material-symbols-outlined'
  $starIcon.textContent = 'star'
  $stars.append($starIcon)
}

const $description = document.createElement('p')
$description.textContent = `Lorem ipsum, dolor sit amet consectetur adipisicing elit.
                Magnam, praesentium nesciunt! Quos cupiditate eaque sint et
                molestiae. Consequatur laudantium enim commodi doloribus
                quisquam error, adipisci, accusantium ad quidem laborum
                deserunt?`
$description.className = 'description'

const $testimonial = document.createElement('div')
$testimonial.className = 'testimonial'

const $testimonial_author = document.createElement('span')
$testimonial_author.className = 'testimonial__author'

const $testimonial__position = document.createElement('span')
$testimonial__position.className = 'testimonial__position'

$testimonial.append($testimonial_author)
$testimonial.append($testimonial__position)

// incluir span.prev y span.next
const $controls = document.createElement('article')
$controls.className = 'controls'

const $prevBtn = document.createElement('span')
$prevBtn.className = 'prevBtn arrow material-symbols-outlined'
$prevBtn.textContent = 'arrow_left_alt'

const $nextBtn = document.createElement('span')
$nextBtn.className = 'nextBtn arrow material-symbols-outlined'
$nextBtn.textContent = 'arrow_right_alt'

$controls.append($prevBtn)
$controls.append($nextBtn)

// incluir el div.stars, p.description, div.testimonial, article.controls
$carrousel_article.append($stars)
$carrousel_article.append($description)
$carrousel_article.append($testimonial)
// $carrousel_article.append($controls)

$slide.append($carrousel_article)
// console.log($slide, $slide.children)

// console.log($slide.innerHTML)

