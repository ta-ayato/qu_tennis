document.addEventListener("DOMContentLoaded", function () {
  var scrollToTopButton = document.getElementById("scrollToTop");

  window.onscroll = function () {
    if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
      scrollToTopButton.style.display = "block";
    } else {
      scrollToTopButton.style.display = "none";
    }
  };

  if(scrollToTopButton){
    scrollToTopButton.addEventListener("click", function () {
    window.scrollToTop(1000);
  });
};

  // グローバルに公開
  window.scrollToTop = function (duration) {
    var start = window.pageYOffset;
    var startTime = "now" in window.performance ? performance.now() : new Date().getTime();

    function scroll() {
      var now = "now" in window.performance ? performance.now() : new Date().getTime();
      var elapsed = now - startTime;
      window.scrollTo(0, easeInOutCubic(elapsed, start, -start, duration));

      if (elapsed < duration) {
        requestAnimationFrame(scroll);
      }
    }

    function easeInOutCubic(t, b, c, d) {
      t /= d / 2;
      if (t < 1) return c / 2 * t * t * t + b;
      t -= 2;
      return c / 2 * (t * t * t + 2) + b;
    }

    requestAnimationFrame(scroll);
  };
});
