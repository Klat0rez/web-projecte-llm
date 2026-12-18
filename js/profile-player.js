// Cerca el reproductor del perfil; la resta de pàgines no necessàriament el contenen.
const reproductorPerfil = document.querySelector(".profile-player");

if (reproductorPerfil) {
  // El control lliscant i l'àudio són dins del mateix reproductor, així evitem seleccionar-ne d'altres.
  const reproductorAudio = reproductorPerfil.querySelector(".profile-player__audio");
  const controlVolum = reproductorPerfil.querySelector(".profile-player__volume");

  // Comprova els tipus abans d'accedir a les propietats específiques de l'àudio i del control.
  if (reproductorAudio instanceof HTMLAudioElement && controlVolum instanceof HTMLInputElement) {
    // El control i l'àudio comparteixen el rang de 0 (silenci) a 1 (volum màxim).
    // Així, la posició inicial del control reflecteix el volum actual del reproductor.
    controlVolum.value = String(reproductorAudio.volume);

    // Cada moviment del control actualitza el volum real; el CSS el mostra en vertical.
    controlVolum.addEventListener("input", () => {
      reproductorAudio.volume = Number(controlVolum.value);
    });
  }
}
