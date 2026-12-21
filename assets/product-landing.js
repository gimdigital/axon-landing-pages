const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navegacao');
const mobileHeader = window.matchMedia('(max-width: 1000px)');

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}

menu.hidden = false;
menu.addEventListener('click', () => {
  const isOpen = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!isOpen));
});

document.querySelector('.site-header').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});

navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (link && mobileHeader.matches) {
    closeMenu();
    const section = document.querySelector(link.hash);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  }
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.site-header')) closeMenu();
});
mobileHeader.addEventListener('change', closeMenu);

const quoteForm = document.querySelector('#quote-form');
const phone = quoteForm.elements.phone;
const cnpj = quoteForm.elements.cnpj;

phone.addEventListener('input', () => {
  const digits = phone.value.replace(/\D/g, '').slice(0, 11);
  const local = digits.slice(2);
  const prefix = local.length > 8 ? 5 : 4;
  phone.value = digits.length <= 2 ? digits : `(${digits.slice(0, 2)}) ${local.slice(0, prefix)}`;
  if (local.length > prefix) phone.value += `-${local.slice(prefix)}`;
  phone.setCustomValidity('');
});

cnpj.addEventListener('input', () => {
  cnpj.value = cnpj.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 14)
    .replace(/^(.{2})(?=.)/, '$1.')
    .replace(/^(.{6})(?=.)/, '$1.')
    .replace(/^(.{10})(?=.)/, '$1/')
    .replace(/^(.{15})(?=.)/, '$1-');
});

document.querySelector('#quote-fields').disabled = false;
