// The site's own pages are the plain HTML files in public/, served at the addresses they always had.
// Next is here for the one page that needs a server: a shared binder, app/b/[token].
export default {
  rewrites: async () => [
    { source: '/', destination: '/index.html' },
    { source: '/help', destination: '/help.html' },
    { source: '/privacy', destination: '/privacy.html' },
  ],
}
