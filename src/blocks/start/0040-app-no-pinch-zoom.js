/* In the installed app only, the page does not pinch-zoom (a browser tab still zooms). */
try {
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
    ['gesturestart', 'gesturechange'].forEach(function (t) {
      document.addEventListener(
        t,
        function (e) {
          e.preventDefault();
        },
        { passive: false }
      );
    });
    document.addEventListener('DOMContentLoaded', function () {
      var vm = document.querySelector('meta[name=viewport]');
      if (vm)
        vm.setAttribute(
          'content',
          'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover'
        );
    });
  }
} catch (e) {}
