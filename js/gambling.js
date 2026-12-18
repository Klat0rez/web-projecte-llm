/*
Elements de la pàgina que controlarà aquest codi.
El document HTML és l'origen de tots els elements. querySelector cerca el primer element que coincideix amb un selector CSS:
el punt selecciona una classe i el símbol # selecciona un identificador.
Elements essencials: aquestes referències connecten el JavaScript amb el rodet, el botó, l'estat i la finestra de vídeo.
*/
const rodet = document.querySelector(".reel");
const ruleta = document.querySelector(".roulette");
const botoGirar = document.querySelector(".open-button");
const estatGir = document.querySelector(".spin-status");
const finestraVideo = document.querySelector(".video-window");
const reproductorVideo = document.querySelector(".winner-video");
const titolVideo = document.querySelector("#video-title");
const botoTancar = document.querySelector(".exit-button");

/*
Targetes i estat.
children conté els elements HTML que hi ha dins del rodet. Array.from els converteix en una llista de JavaScript.
let és una paraula reservada que declara la variable estaGirant, el valor de la qual canviarà mentre la ruleta funciona.
Element essencial: la llista targetes conserva les opcions originals i estaGirant evita que se superposin dos girs.
*/
const targetes = Array.from(rodet.children);
let estaGirant = false;

/*
Barreja de les targetes.
La funció rep una llista i en crea una còpia amb [...elements], per no canviar l'ordre original de l'HTML.
El bucle for recorre la còpia del final al principi i intercanvia cada element amb una posició aleatòria.
Math.random genera un valor entre 0 i 1; Math.floor el converteix en un índex enter.
return envia la llista barrejada de tornada a la part del codi que ha cridat la funció.
Elements essencials: barreja només una còpia i deixa intactes les targetes originals.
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
Inici del gir i elecció del vídeo.
La funció es crida en prémer el botó. Primer evita iniciar dos girs alhora i després prepara quatre rondes barrejades.
Elements essencials: els estats estaGirant i botoGirar.disabled bloquegen girs simultanis.
*/
function girar() {
  if (estaGirant) return;

  estaGirant = true;
  botoGirar.disabled = true;
  estatGir.textContent = "La ruleta està girant...";

  /*
  Array.from crea quatre rondes i executa una funció de resposta (la funció fletxa () => ...) per a cadascuna.
  flat ajunta les rondes; map executa una funció de resposta per crear una còpia visual de cada targeta.
  cloneNode(true) copia també la imatge i el text que hi ha dins la targeta.
  Els tres punts (...) passen cada còpia com un element separat a replaceChildren.
  Elements essencials: replaceChildren substitueix el rodet i cloneNode conserva el contingut visual de cada opció.
  */
  const rondes = Array.from({ length: 4 }, () => barreja(targetes));
  const targetesDelRodet = rondes.flat().map((targeta) => targeta.cloneNode(true));
  rodet.replaceChildren(...targetesDelRodet);

  /*
  Math.random tria quina targeta guanyarà dins l'última ronda.
  rondes[3] és la quarta ronda perquè les llistes comencen a l'índex 0.
  dataset.youtube llegeix l'identificador de YouTube de la targeta guanyadora.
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
  addEventListener registra un escoltador d'esdeveniments que s'executarà quan acabi la transició CSS.
  "transitionend" és el nom de l'esdeveniment; la funció fletxa () => { ... } és la resposta que executa.
  { once: true } indica que el navegador elimini aquest escoltador després d'executar-lo una vegada.
  Elements essencials: a "transitionend" s'alliberen els controls i s'obté el vídeo guanyador.
  */
  rodet.addEventListener("transitionend", () => {
    estaGirant = false;
    botoGirar.disabled = false;
    estatGir.textContent = "Prem el botó per tornar a girar.";

    /*
    querySelector("span") cerca el nom dins la targeta i textContent en llegeix el text.
    dataset.youtube correspon a l'atribut data-youtube de l'HTML.
    */
    titolVideo.textContent = targetaGuanyadora.querySelector("span").textContent;
    reproductorVideo.src = `https://www.youtube-nocookie.com/embed/${targetaGuanyadora.dataset.youtube}?autoplay=1&rel=0`;
    finestraVideo.showModal();
  }, { once: true });

  rodet.style.transform = `translateX(-${posicioFinal}px)`;
}

/*
El botó «Invoca» no executa girar mentre es carrega la pàgina.
addEventListener("click", girar) connecta el clic amb la funció girar.
Element essencial: el botó ha de conservar la classe open-button perquè aquesta connexió funcioni.
*/
botoGirar.addEventListener("click", girar);

/*
Tancament i neteja del vídeo.
El clic tanca el diàleg. L'event close també es produeix si es tanca amb la tecla Esc.
S'elimina la font per aturar la reproducció i alliberar el recurs.
*/
botoTancar.addEventListener("click", () => finestraVideo.close());
finestraVideo.addEventListener("close", () => {
  reproductorVideo.removeAttribute("src");
});
