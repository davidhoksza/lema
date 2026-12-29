/* Běží i ve starém WebView: když chybí to, co aplikace potřebuje, ukáže prosbu o aktualizaci. */
if(!(window.CSS&&CSS.supports('translate','1px')&&CSS.supports('selector(:is(a))')&&'noModule' in document.createElement('script')))document.getElementById('old').hidden=false;
