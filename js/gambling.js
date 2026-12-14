/*
Elements de la pàgina que controlarà aquest codi.
document representa el document HTML. querySelector cerca el primer element que coincideix amb un selector CSS:
el punt és un class selector i el símbol # és un ID selector.
const és una keyword que crea una referència que no es tornarà a assignar.
*/
const rodet = document.querySelector(".reel");
const ruleta = document.querySelector(".roulette");
const botoGirar = document.querySelector(".open-button");
const estatGir = document.querySelector(".spin-status");
const finestraVideo = document.querySelector(".video-window");
const reproductorVideo = document.querySelector(".winner-video");
const titolVideo = document.querySelector("#video-title");
const botoTancar = document.querySelector(".exit-button");
const botoReproduccio = document.querySelector(".play-pause-button");

/*
Targetes i estat.
children conté els elements HTML que hi ha dins del rodet. Array.from els converteix en un JavaScript array.
let és una keyword que declara la variable estaGirant, el valor de la qual canviarà mentre la ruleta funciona.
*/
const targetes = Array.from(rodet.children);
let estaGirant = false;

/*
Barreja de les targetes.
La function rep un array i en crea una còpia amb [...elements], per no canviar l'ordre original de l'HTML.
El for loop recorre la còpia del final al principi i intercanvia cada element amb una posició aleatòria.
Math.random genera un valor entre 0 i 1; Math.floor el converteix en un índex enter.
return envia l'array barrejat de tornada a la part del codi que ha cridat la function.
*/
function barreja(elements) {
  const barrejats = [...elements];
  for (let i = barrejats.length - 1; i > 0; i -= 1) {
    const indexCanvi = Math.floor(Math.random() * (i + 1));
    [barrejats[i], barrejats[indexCanvi]] = [barrejats[indexCanvi], barrejats[i]];
  }
  return barrejats;
}

/*
Reproducció del vídeo.
play demana al navegador que reprodueixi el vídeo. La Promise retorna un error si el navegador ho impedeix;
catch el captura i l'escriu a la consola, en lloc d'amagar-lo.
*/
function reproduirVideo() {
  reproductorVideo.play().catch((errada) => {
    console.warn("No s'ha pogut iniciar el vídeo.", errada);
  });
}

/*
Inici del gir i elecció del vídeo.
La function es crida en prémer el botó. Primer evita iniciar dos girs alhora i després prepara quatre rondes barrejades.
*/
function girar() {
  if (estaGirant) return;

  estaGirant = true;
  botoGirar.disabled = true;
  estatGir.textContent = "La ruleta està girant...";

  /*
  Array.from crea quatre rondes i executa un callback (la arrow function () => ...) per a cadascuna.
  flat ajunta les rondes; map executa un callback per crear una còpia visual de cada targeta.
  cloneNode(true) copia també la imatge i el text que hi ha dins la targeta.
  Els tres punts (...) passen cada còpia com un element separat a replaceChildren.
  */
  const rondes = Array.from({ length: 4 }, () => barreja(targetes));
  const targetesDelRodet = rondes.flat().map((targeta) => targeta.cloneNode(true));
  rodet.replaceChildren(...targetesDelRodet);

  /*
  Math.random tria quina targeta guanyarà dins l'última ronda.
  rondes[3] és la quarta ronda perquè les llistes comencen a l'índex 0.
  dataset.video llegeix l'atribut HTML data-video de la targeta guanyadora.
  La posició final es calcula perquè el centre d'aquesta targeta quedi sota l'indicador.
  getBoundingClientRect i clientWidth llegeixen les mides reals dels elements a la pàgina.
  */
  const posicioGuanyadora = Math.floor(Math.random() * targetes.length);
  const targetaGuanyadora = rondes[3][posicioGuanyadora];
  const indexGuanyador = targetes.length * 3 + posicioGuanyadora;
  const ampladaTargeta = rodet.firstElementChild.getBoundingClientRect().width;
  const posicioFinal = indexGuanyador * ampladaTargeta
    + ampladaTargeta / 2
    - ruleta.clientWidth / 2;

  /*
  Es posa el rodet a l'inici i es força el navegador a recalcular-ne la disposició.
  Així, quan s'aplica la posició final, el navegador inicia la transició definida al CSS.
  */
  rodet.style.transition = "none";
  rodet.style.transform = "translateX(0)";
  void rodet.offsetWidth;
  rodet.style.removeProperty("transition");

  /*
  addEventListener registra un event listener que s'executarà quan acabi la transició CSS.
  "transitionend" és el nom de l'event; la arrow function () => { ... } és el callback que respon.
  { once: true } indica que el navegador elimini aquest event listener després d'executar-lo una vegada.
  */
  rodet.addEventListener("transitionend", () => {
    estaGirant = false;
    botoGirar.disabled = false;
    estatGir.textContent = "Prem el botó per tornar a girar.";

    /*
    querySelector("span") cerca el nom dins la targeta i textContent en llegeix el text.
    dataset.video correspon a l'atribut data-video de l'HTML; encodeURIComponent prepara el nom per a un URL.
    */
    titolVideo.textContent = targetaGuanyadora.querySelector("span").textContent;
    reproductorVideo.src = `media/${encodeURIComponent(targetaGuanyadora.dataset.video)}`;
    finestraVideo.showModal();

    reproduirVideo();
  }, { once: true });

  rodet.style.transform = `translateX(-${posicioFinal}px)`;
}

/*
El botó «Summon» no executa girar mentre es carrega la pàgina.
addEventListener("click", girar) li diu al navegador que cridi la function girar quan l'usuari hi faci clic.
S'hi passa el nom de la function sense parèntesis; escriure girar() l'executaria immediatament.
*/
botoGirar.addEventListener("click", girar);

/*
Botó de reproducció/pausa.
paused indica si el vídeo està aturat. El botó crida play o pause segons aquest estat.
La sintaxi () => { ... } és una arrow function curta que s'executa quan arriba el clic.
Els events play i pause actualitzen el text del botó quan canvia la reproducció.
*/
botoReproduccio.addEventListener("click", () => {
  if (reproductorVideo.paused) {
    reproduirVideo();
  } else {
    reproductorVideo.pause();
  }
});
reproductorVideo.addEventListener("play", () => {
  botoReproduccio.textContent = "Pausa";
});
reproductorVideo.addEventListener("pause", () => {
  botoReproduccio.textContent = "Reprodueix";
});

/*
Tancament i neteja del vídeo.
El clic tanca el diàleg. L'event close també es produeix si es tanca amb la tecla Esc.
Es posa el vídeo en pausa, s'elimina la font i load reinicia el reproductor per alliberar el recurs.
*/
botoTancar.addEventListener("click", () => finestraVideo.close());
finestraVideo.addEventListener("close", () => {
  reproductorVideo.pause();
  reproductorVideo.removeAttribute("src");
  reproductorVideo.load();
});
