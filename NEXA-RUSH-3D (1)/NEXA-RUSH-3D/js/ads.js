// Ads stay OFF until you fill this in. Nothing fake is shown.
const ADS={
  sponsor:{text:'',link:''},   // your own / direct sponsor banner, e.g. text:'Ad: My Shop', link:'https://...'
  adsense:'',                  // 'ca-pub-XXXXXXXX' (needs an approved https site with H5 Games Ads)
  test:true                    // set false only when live
};
if(ADS.adsense){
  const s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';
  s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ADS.adsense;
  if(ADS.test)s.dataset.adbreakTest='on';
  document.head.append(s);window.adsbygoogle=window.adsbygoogle||[];
}
function adBreak(o){if(ADS.adsense)window.adsbygoogle.push(o)}
function sponsorBanner(parent){
  if(!ADS.sponsor.text)return;
  const a=document.createElement('a');a.className='ad';a.textContent=ADS.sponsor.text;a.href=ADS.sponsor.link;a.target='_blank';a.rel='noopener sponsored';parent.append(a);
}
