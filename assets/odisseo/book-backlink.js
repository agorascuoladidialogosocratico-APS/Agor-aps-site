(() => {
  const links=document.querySelectorAll('a[data-book-return]');
  if (!links.length) return;
  const query=new URLSearchParams(location.search);
  const lang=query.get('libro'), page=query.get('pagina');
  if (!['it','en'].includes(lang) || !/^[1-9]\d{0,2}$/.test(page || '') || Number(page)>276) return;
  for (const link of links) {
    const dest=new URL(link.href);
    dest.searchParams.set('lang',lang);
    dest.searchParams.set('p',page);
    link.href=dest.href;
    link.textContent=lang==='en' ? `Back to the book · page ${page}` : `Torna al libro · pagina ${page}`;
    link.lang=lang;
  }
})();
