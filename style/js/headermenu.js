document.addEventListener('DOMContentLoaded', function() {
  const hambergerIcon = document.getElementById('icon_hamberger');
  const menuHamberger = document.querySelector('.menu_hamberger');

  hambergerIcon.addEventListener('click', function() {
    menuHamberger.classList.toggle('active');
  });
});
