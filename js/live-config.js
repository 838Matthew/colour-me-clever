// The database that carries a live game between phones. Only the public address can reach it, so nowhere else offers live play.
export const DB=location.hostname.endsWith('github.io')?'https://colour-me-clever-default-rtdb.europe-west1.firebasedatabase.app':'';
export const HOME='https://838matthew.github.io/colour-me-clever/';
