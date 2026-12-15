// EFF-aligned Spanish safety and clarity filter.
// Excludes profanity, slurs, hate speech, explicit sexual/intimate/scatological terms,
// abuse, severe violence, self-harm, hard drugs, and severe medical trauma,
// while preserving ordinary everyday Spanish words so dictionary familiarity stays high.

export const SAFE_WORD_EXCEPTIONS = new Set([
  "acostar",
  "acostado",
  "acostada",
  "agreste",
  "azotea",
  "bombero",
  "bombillo",
  "bombon",
  "condensar",
  "condensado",
  "disparate",
  "disparidad",
  "estafeta",
  "flautista",
  "sombra",
  "sombrero",
  "sombrilla",
  "viola",
  "violeta",
  "violin",
  "violinista",
]);

// Less-common member of Spanish homophone pairs (EFF criterion: avoid spelling doubt on recall).
export const EXCLUDED_HOMOPHONES = new Set([
  "abrasar",
  "asta",
  "baca",
  "basto",
  "botar",
  "cavo",
  "cayo",
  "caza",
  "ceda",
  "ciento",
  "cierra",
  "cocer",
  "echo",
  "gravar",
  "herrar",
  "hierva",
  "honda",
  "huso",
  "maya",
  "ojear",
  "ora",
  "poso",
  "poyo",
  "rallar",
  "rebelar",
  "riza",
  "savia",
  "sebo",
  "sima",
  "sumo",
  "tasa",
  "tuvo",
  "vaya",
  "vello",
  "vienes",
]);

export const BANNED_WORD_PATTERNS = Object.freeze([
  // 1. Abuse, severe violence, self-harm, violent crime
  /^abort/, /^abus/, /^acos/, /^agred/, /^agres/, /^ahorc/, /^amput/, /^apunal/,
  /^asesin/, /^asfixi/, /^ataud/, /^atentad/, /^autopsi/, /^cadav/, /^canibal/,
  /^castr/, /^crucifi/, /^decapit/, /^degoll/, /^desangr/, /^descuart/,
  /^desgarr/, /^empal/, /^envenen/, /^esclav/, /^estrang/, /^estupr/,
  /^eutanasi/, /^exhum/, /^extermin/, /^extors/, /^femicid/, /^feminicid/,
  /^flagel/, /^fusil/, /^genocid/, /^guillotin/, /^hitler/, /^holocaust/,
  /^homicid/, /^horca/, /^infantic/, /^lapid/, /^linch/, /^maltrat/, /^masacr/,
  /^matader/, /^matador/, /^matanz/, /^matar/, /^morgue/, /^muert/, /^mutil/, /^nazi/,
  /^necro/, /^parricid/, /^patibul/, /^punal/, /^secuestr/, /^sicari/,
  /^suicid/, /^terror/, /^tirote/, /^tortur/, /^ultraj/, /^verdug/, /^viol/,

  // 2. Profanity, slurs, hate speech, derogatory terms
  /^antisemit/, /^apartheid/, /^babos/, /^bastard/, /^bolud/, /^cabron/,
  /^caga/, /^cago/, /^capull/, /^chot/, /^coger/, /^conch/, /^cojon/, /^cretin/,
  /^culo/, /^estupid/, /^fascis/, /^forro/, /^garch/, /^gilipoll/, /^guarr/,
  /^hijoput/, /^homofob/, /^huevon/, /^idiot/, /^imbecil/, /^joder/, /^jodid/,
  /^joto/, /^machis/, /^maldit/, /^maric/, /^marimach/, /^marran/, /^mierd/,
  /^mongol/, /^negrer/, /^ojete/, /^orto$/, /^ortos$/, /^paja/, /^pajear/,
  /^pajo/, /^pelotud/, /^pendej/, /^perra/, /^pija/, /^pijo/, /^polla/,
  /^pordios/, /^porong/, /^puta/, /^pute/, /^puto/, /^racis/, /^retrasad/,
  /^sexis/, /^subnormal/, /^sudaca/, /^supremac/, /^tarad/, /^transfob/,
  /^trolo/, /^verga/, /^xenofob/, /^zorra/,

  // 3. Explicit sexual, intimate anatomy, orientation/gender, scatological
  /^aberr/, /^ablacion/, /^adulter/, /^anal$/, /^anales$/, /^androg/, /^axila/,
  /^bestial/, /^braga/, /^braguet/, /^burdel/, /^cachond/, /^calzon/, /^carnal/,
  /^chup/, /^clitor/, /^cochin/, /^coit/, /^concubin/, /^copro/, /^copul/,
  /^corse/, /^defec/, /^degener/, /^deprav/, /^desnud/, /^enema/, /^erect/,
  /^erecc/, /^erotic/, /^escori/, /^escroful/, /^escrot/, /^escup/, /^esfinter/,
  /^esmegm/, /^esperm/, /^estierc/, /^eunuc/, /^excita/, /^excre/, /^eyacul/,
  /^falic/, /^falo$/, /^fecal/, /^fetich/, /^fetid/, /^feto/, /^flato/,
  /^flatul/, /^folla/, /^follon/, /^fornic/, /^frigid/, /^gay/, /^genital/,
  /^gland/, /^gluteo/, /^hediond/, /^hedor/, /^hermafr/, /^himen/, /^incest/,
  /^ingle/, /^lasciv/, /^lavativ/, /^laxant/, /^lenceri/, /^lesbi/, /^libertin/,
  /^libid/, /^lubric/, /^lujuri/, /^malolien/, /^mamad/, /^mamar/, /^masoqu/,
  /^masturb/, /^mear/, /^menstru/, /^meon/, /^meretriz/, /^miccion/, /^mugrient/,
  /^nalg/, /^ninfom/, /^obscen/, /^orgasm/, /^orgia/, /^orina/, /^ovari/,
  /^ovul/, /^pederast/, /^pedofil/, /^pedo$/, /^pedorr/, /^pedos/, /^pelv/,
  /^pene/, /^perin/, /^pervers/, /^pervert/, /^pezon/, /^pipi$/, /^pito$/,
  /^pitos$/, /^placent/, /^podrid/, /^porno/, /^porquer/, /^posader/, /^prepuc/,
  /^promiscu/, /^prostata/, /^prostib/, /^prostit/, /^proxenet/, /^pubi/,
  /^pudend/, /^pudrir/, /^purgan/, /^pus$/, /^pustul/, /^putref/, /^putrid/,
  /^rectal/, /^sadico/, /^sadism/, /^sadomas/, /^semen/, /^seminal/, /^seno/,
  /^sensual/, /^sexo/, /^sexual/, /^sobac/, /^sodom/, /^supur/, /^tampon/,
  /^tanga/, /^testicul/, /^teta/, /^teton/, /^transex/, /^transgen/, /^traser/,
  /^travest/, /^ureter/, /^uretr/, /^urinari/, /^uter/, /^vagin/, /^vejig/,
  /^venere/, /^vomit/, /^voyeur/, /^vulgar/, /^vulv/, /^zoofil/,

  // 4. Hard drugs, severe medical trauma, serious diseases
  /^absces/, /^alzheim/, /^anfet/, /^anorex/, /^aneurism/, /^autis/, /^biopsia/,
  /^bulim/, /^cancer/, /^carcin/, /^coca/, /^colera/, /^demenc/, /^dement/,
  /^depres/, /^diarre/, /^disenter/, /^drog/, /^emboli/, /^epilep/, /^esquiz/,
  /^gangren/, /^gonorr/, /^hemofil/, /^hemorrag/, /^hemorro/, /^heroin/,
  /^herpes/, /^icteric/, /^infart/, /^isquemi/, /^lepra/, /^leucemi/, /^marihuan/,
  /^metanfet/, /^morfina/, /^narco/, /^opio/, /^papilom/, /^paralit/, /^psicop/,
  /^quimio/, /^sarcom/, /^sarn/, /^septic/, /^sida/, /^sifilis/, /^sordomud/,
  /^tifo/, /^tifus/, /^tuberc/, /^tumor/, /^ulcer/, /^viruel/,

  // 5. Substring catchers for prefixed or compound forms
  /abus/, /asesin/, /bolud/, /cabron/, /cocain/, /concha/, /droga/, /erot/,
  /eyacul/, /fornic/, /genocid/, /gilipoll/, /heroin/, /incest/, /lesbi/,
  /marihuan/, /masacr/, /masturb/, /mierd/, /narcot/, /orgasm/, /pedofil/,
  /pelotud/, /pendej/, /porn/, /prostit/, /puta/, /racis/, /secuestr/,
  /sexual/, /sordomud/, /suicid/, /tortur/, /transex/, /transgen/, /travest/,
  /verga/, /violad/, /violar/, /violenc/,
]);

export function isUnsafeSpanishWord(word) {
  if (typeof word !== "string") {
    return true;
  }
  const normalized = word
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (SAFE_WORD_EXCEPTIONS.has(normalized)) {
    return false;
  }

  if (EXCLUDED_HOMOPHONES.has(normalized)) {
    return true;
  }

  return BANNED_WORD_PATTERNS.some((pattern) => pattern.test(normalized));
}
