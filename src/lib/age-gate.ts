export const AGE_COOKIE = "age_verified";

/** Runs in <head> before first paint so returning visitors never see the gate flash. */
export const ageGateBootScript = `try{if(document.cookie.split('; ').indexOf('${AGE_COOKIE}=1')>-1)document.documentElement.classList.add('age-ok')}catch(e){}`;
