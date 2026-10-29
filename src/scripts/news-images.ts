function settleUnsizedNewsImages() {
  document.querySelectorAll<HTMLImageElement>('img.news-body-image--unsized').forEach((image) => {
    const settle = () => image.classList.remove('news-body-image--unsized')
    if (image.complete && image.naturalWidth) settle()
    else image.addEventListener('load', settle, { once: true })
  })
}

settleUnsizedNewsImages()
document.addEventListener('astro:page-load', settleUnsizedNewsImages)
