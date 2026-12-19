const target = document.getElementById('archive-target');
if (target) {
  const destination = new URL(target.getAttribute('href'), window.location.href);
  if (destination.origin === location.origin && destination.pathname.startsWith('/archiv/')) {
    destination.search = location.search;
    destination.hash = location.hash;
    location.replace(destination.href);
  }
}
