import './style.css';

document.addEventListener('DOMContentLoaded', () => {
  const hamburger = document.getElementById('hamburger-menu');
  const navList = document.getElementById('nav-list');

  if (hamburger && navList) {
    hamburger.addEventListener('click', () => {
      navList.classList.toggle('show');
    });
  }

  const subscribeForm = document.getElementById('subscribe-form');
  if (subscribeForm) {
    subscribeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('sub-email').value;
      if (emailInput.trim() === '') {
        alert('Por favor, ingresa un correo válido.');
      } else {
        alert(`¡Gracias por suscribirte con el correo: ${emailInput}!`);
        subscribeForm.reset();
      }
    });
  }
});
