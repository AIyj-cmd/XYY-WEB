// The homepage and its CSP hash must use exactly the same script bytes.
export const homeGtmBootstrap = `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
`
