// Comprehensive Spanish safety filter to keep the public passphrase wordlist
// free of profanity, slurs, violence, abuse, sexual terms, drugs, crime,
// severe medical trauma, and grim vocabulary across Spain and Latin America.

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
  "sombra",
  "sombrero",
  "sombrilla",
  "viola",
  "violeta",
  "violin",
  "violinista",
]);

export const BANNED_WORD_PATTERNS = Object.freeze([
  // Abuse, violence, crime, weapons, war
  /^abort/, /^abus/, /^acos/, /^agred/, /^agres/, /^ahog/, /^ahorc/, /^amput/,
  /^apunal/, /^asalt/, /^asesin/, /^asfixi/, /^ataud/, /^atentad/, /^atrac/,
  /^atroc/, /^atroz/, /^autopsi/, /^azot/, /^bala$/, /^balac/, /^balas/,
  /^belic/, /^bofet/, /^bomb/, /^brutal/, /^cadav/, /^calaboz/, /^calaver/,
  /^canibal/, /^carcel/, /^carnicer/, /^castr/, /^catastrof/, /^cautiv/,
  /^cementeri/, /^chantaj/, /^complic/, /^conden/, /^conspir/, /^contraband/,
  /^corrup/, /^crimen/, /^criminal/, /^crucifi/, /^cruel/, /^cuchill/, /^culp/,
  /^decapit/, /^degoll/, /^delincu/, /^delit/, /^desangr/, /^desastr/,
  /^descuart/, /^desgarr/, /^desgraci/, /^deshonr/, /^desol/, /^despot/,
  /^despreci/, /^destroz/, /^destru/, /^devast/, /^dictad/, /^dispar/,
  /^ejecut/, /^embosc/, /^empal/, /^encarcel/, /^enemig/, /^envenen/,
  /^esclav/, /^escopet/, /^estaf/, /^estall/, /^estrang/, /^estupr/,
  /^eutanasi/, /^exhum/, /^explot/, /^extermin/, /^extors/, /^fallec/,
  /^falsific/, /^fatal/, /^fechor/, /^felon/, /^femicid/, /^feminicid/,
  /^flagel/, /^forajid/, /^fosa/, /^fraud/, /^fugitiv/, /^funer/, /^fusil/,
  /^gangster/, /^garrote/, /^genocid/, /^golpe/, /^granad/, /^grillet/,
  /^guerr/, /^guillotin/, /^hampon/, /^herid/, /^hijoput/, /^hitler/,
  /^holocaust/, /^homicid/, /^horca/, /^horrend/, /^horrib/, /^horror/,
  /^hostig/, /^hostil/, /^humill/, /^hurt/, /^ilegal/, /^incendi/, /^infantic/,
  /^inquisic/, /^intimid/, /^invadir/, /^invasion/, /^ladron/, /^lapid/,
  /^latig/, /^lesion/, /^linch/, /^luto/, /^mafia/, /^maldad/, /^maldic/,
  /^maldit/, /^malefici/, /^malevol/, /^malhechor/, /^malici/, /^malign/,
  /^maltrat/, /^malvad/, /^malvers/, /^masacr/, /^matader/, /^matador/,
  /^matanz/, /^matar/, /^maton/, /^mercenar/, /^metrallet/, /^morgue/,
  /^moribund/, /^morir/, /^mortaj/, /^mortal/, /^mortif/, /^motin/, /^muert/,
  /^mutil/, /^navaj/, /^nazi/, /^necro/, /^odio/, /^odiar/, /^opres/, /^oprim/,
  /^paliz/, /^pandill/, /^parricid/, /^patibul/, /^pelea/, /^peligro/,
  /^pervers/, /^pervert/, /^pillaj/, /^pirat/, /^pistol/, /^prision/,
  /^presidi/, /^preso/, /^profan/, /^profug/, /^proscrit/, /^punal/,
  /^quebrant/, /^quemad/, /^rabia/, /^rapi/, /^rapto/, /^raptar/, /^rebelion/,
  /^reclus/, /^redada/, /^refriega/, /^rehen/, /^rencor/, /^repres/,
  /^revanch/, /^revolver/, /^revuelt/, /^reyert/, /^rifle/, /^robar/, /^robo/,
  /^rufi/, /^ruina/, /^sabot/, /^sadico/, /^sadism/, /^sadomas/, /^sangr/,
  /^sanguin/, /^saque/, /^satan/, /^secuestr/, /^sedici/, /^sepelio/,
  /^sepult/, /^sicari/, /^siniestr/, /^soborn/, /^sublev/, /^subvers/,
  /^sufrid/, /^sufrir/, /^suicid/, /^suplici/, /^terrib/, /^terror/, /^tiran/,
  /^tirote/, /^torment/, /^tortur/, /^trafic/, /^tragedi/, /^tragic/,
  /^traici/, /^traidor/, /^trampa/, /^trifulc/, /^trinchera/, /^tumba/,
  /^tumult/, /^ultraj/, /^usurp/, /^vandal/, /^vejamen/, /^vejar/, /^vendetta/,
  /^venen/, /^veng/, /^verdug/, /^victim/, /^vil$/, /^vileza/, /^viol/,
  /^zarpaz/, /^zomb/,

  // Sexual, obscene, profanity, slurs, discriminatory
  /^aberr/, /^ablacion/, /^abducc/, /^abduct/, /^adulter/, /^antisemit/,
  /^apartheid/, /^babos/, /^bastard/, /^bestial/, /^blasfem/, /^bolud/,
  /^braga/, /^burdel/, /^cabron/, /^caga/, /^cago/, /^calumni/, /^capull/,
  /^celos/, /^chot/, /^chup/, /^clitor/, /^coger/, /^coit/, /^conch/,
  /^copro/, /^copul/, /^cretin/, /^culo/, /^defec/, /^degener/, /^deprav/,
  /^desnud/, /^diabl/, /^difam/, /^demoni/, /^erect/, /^erecc/, /^erotic/,
  /^escori/, /^escroto/, /^escup/, /^esmegm/, /^esperm/, /^estupid/,
  /^excrement/, /^eyacul/, /^falic/, /^falo$/, /^fascis/, /^fecal/, /^fetich/,
  /^fetid/, /^feto/, /^flatul/, /^fornic/, /^forro/, /^garch/, /^gayumb/,
  /^genital/, /^gilipoll/, /^groser/, /^hedor/, /^homofob/, /^huevon/,
  /^idiot/, /^imbecil/, /^impud/, /^incest/, /^indecent/, /^infame/,
  /^infamia/, /^infiel/, /^infiern/, /^injuri/, /^inmoral/, /^inmundo/,
  /^insult/, /^joder/, /^jodid/, /^joto/, /^lasciv/, /^libidin/, /^lujuri/,
  /^machis/, /^mamad/, /^mamar/, /^maric/, /^marimach/, /^masturb/, /^mear/,
  /^menstru/, /^mentecat/, /^meretriz/, /^mierd/, /^miserab/, /^miseri/,
  /^mocos/, /^molest/, /^mongol/, /^monstru/, /^morbid/, /^morbo/, /^mugre/,
  /^nalg/, /^ninfom/, /^obscen/, /^ofens/, /^orgasm/, /^orgia/, /^orina/,
  /^paja/, /^pajear/, /^pajo/, /^patetic/, /^pecad/, /^pederast/, /^pedofil/,
  /^pedo$/, /^pedos/, /^pelotud/, /^pendej/, /^pene/, /^perra/, /^pija/,
  /^pijo/, /^podrid/, /^polla/, /^porno/, /^porong/, /^porquer/, /^posader/,
  /^prepuc/, /^promiscu/, /^prostib/, /^prostit/, /^proxenet/, /^pudrir/,
  /^pus$/, /^puta/, /^pute/, /^puto/, /^putref/, /^putrid/, /^racis/,
  /^repugn/, /^repuls/, /^retrasad/, /^ridicul/, /^segreg/, /^semen/,
  /^sexis/, /^sexo/, /^sexual/, /^sodom/, /^subnormal/, /^suci/, /^supremac/,
  /^tarad/, /^testicul/, /^teta/, /^teton/, /^tonto/, /^transfob/, /^trolo/,
  /^vagin/, /^verga/, /^verguenz/, /^vicio/, /^vulgar/, /^vulv/, /^xenofob/,
  /^zoofil/, /^zorra/, /^zurr/,

  // Drugs, addiction, severe disease, grim / depressing terms
  /^abandono/, /^abandonar/, /^abandonado/, /^alcohol/, /^anfet/, /^anorex/,
  /^asquer/, /^basur/, /^borrach/, /^bulim/, /^cancer/, /^carrona/, /^coca/,
  /^colera/, /^contagi/, /^deform/, /^dement/, /^depres/, /^desesper/,
  /^diarre/, /^dolor/, /^drog/, /^ebri/, /^embriag/, /^enferm/, /^engendr/,
  /^epidemi/, /^epilep/, /^eruct/, /^esputo/, /^esquiz/, /^fobia/, /^fracas/,
  /^gangren/, /^gonorr/, /^hambr/, /^hematom/, /^hemorrag/, /^hemorro/,
  /^heroin/, /^herpes/, /^histeria/, /^huerfan/, /^indigent/, /^infart/,
  /^infect/, /^infecc/, /^infest/, /^intoxic/, /^lacra/, /^lepra/, /^leucemi/,
  /^llaga/, /^locur/, /^macabr/, /^maniac/, /^manicom/, /^marihuan/,
  /^mendig/, /^metanfet/, /^miedo/, /^morfina/, /^narco/, /^nause/, /^nefast/,
  /^neurot/, /^nociv/, /^opio/, /^pandemi/, /^panico/, /^paranoi/, /^parasi/,
  /^pavor/, /^pesadill/, /^peste/, /^pestil/, /^piojo/, /^plaga/, /^pobre/,
  /^psicop/, /^pulga/, /^rata$/, /^ratas/, /^rechaz/, /^sarna/, /^senil/,
  /^sida/, /^sifilis/, /^tifo/, /^toxic/, /^trastorn/, /^trauma/, /^triste/,
  /^tuberc/, /^tumor/, /^ulcer/, /^varicel/, /^verrug/, /^viruel/, /^virus/,
  /^vomit/,

  // Substring catchers for prefixed or compound variants
  /abus/, /asesin/, /bolud/, /cabron/, /cocain/, /concha/, /droga/, /eyacul/, /fornic/,
  /genocid/, /gilipoll/, /heroin/, /incest/, /marihuan/, /masacr/, /masturb/,
  /mierd/, /narcot/, /orgasm/, /pedofil/, /pelotud/, /pendej/, /porn/,
  /prostit/, /puta/, /secuestr/, /suicid/, /tortur/, /verga/, /violad/,
  /violar/, /violenc/,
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

  return BANNED_WORD_PATTERNS.some((pattern) => pattern.test(normalized));
}
