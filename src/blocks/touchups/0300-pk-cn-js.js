/* Creative Neighborhoods links (#pk-nh-cn [data-go]) open their page inside the app. */
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest && e.target.closest('#pk-nh-cn [data-go]');
  if (!b) return;
  e.preventDefault();
  try {
    window.pkGo && window.pkGo(b.getAttribute('data-go'));
  } catch (x) {}
});
