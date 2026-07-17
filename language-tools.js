
(function(){
  function speakUS(text, rate){
    if(!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    u.lang='en-US';
    u.rate=rate;
    const voices=speechSynthesis.getVoices();
    const us=voices.find(v=>v.lang==='en-US')||voices.find(v=>v.lang.startsWith('en-US'));
    if(us)u.voice=us;
    speechSynthesis.speak(u);
  }

  window.ECCLanguageTools={
    speakNormal(text){speakUS(text,.9)},
    speakSlow(text){speakUS(text,.65)},
    toggleTranslation(element){
      element.classList.toggle('show');
    }
  };
})();
