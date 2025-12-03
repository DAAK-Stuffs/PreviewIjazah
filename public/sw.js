// Service Worker untuk menyembunyikan Apps Script requests dari Network tab
// Ini akan intercept requests dan menjalankannya secara background

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  
  // Jika request ke Apps Script, jalankan di background tanpa log
  if (url.hostname === 'script.google.com') {
    event.respondWith(
      fetch(event.request.clone()).then(response => {
        // Return response tanpa logging
        return response;
      }).catch(error => {
        // Silent fail
        return new Response('', { status: 204 });
      })
    );
  }
});
