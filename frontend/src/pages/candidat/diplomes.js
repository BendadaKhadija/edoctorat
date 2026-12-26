// Repris de src/app/enums/ de l ancien projet Angular.

export const MENTIONS = ['Passable', 'Assez bien', 'Bien', 'Tres bien', 'Excellent'];

const OPTIONS = {
  BAC: [
    'Sciences Maths A', 'Sciences Maths B', 'Sciences de la Vie et de la Terre',
    'Sciences Physiques et Chimiques', 'Sciences Economiques',
    'Techniques de Gestion et de Comptabilite', 'Sciences agronomiques',
    'Sciences et Technologies Electriques', 'Sciences et Technologies Mecaniques',
    'Arts Appliques', 'Sciences Humaines', 'Sciences de la Chariaa',
    'Sciences de Langue Arabe',
  ],
  DUT: [
    'Batiment, travaux publics', 'Genie civil, construction durable',
    'Genie thermique et energie', 'Biologie, biochimie, agroalimentaire',
    'Genie biologique', 'Chimie, physique et materiau',
    'Genie chimique genie des procedes', 'Mesures physiques',
    'Science et genie des materiaux', 'Commerce, economie, gestion',
    'Gestion administrative et commerciale des organisations',
    'Gestion des entreprises et des administrations',
    'Techniques de commercialisation', 'Droit, immobilier', 'Carrieres juridiques',
    'Electricite, energie', 'Hygiene securite environnement',
    'Industrie (qualite, securite, maintenance, packaging)',
    'Genie industriel et maintenance', 'Packaging emballage et conditionnement',
    'Genie electrique et informatique industrielle', 'Informatique',
    'Reseaux et telecommunications', 'Statistique et informatique decisionnelle',
    'Genie mecanique et productique', 'Gestion logistique et transport',
    'Qualite logistique industrielle et organisation',
  ],
  DEUG: [
    'Mathematiques, informatique et applications aux sciences',
    'Sciences de la matiere', 'Sciences et technologies pour l ingenieur',
    'Sciences de la Terre et de l Univers', 'Sciences de la vie',
    'Mathematiques appliquees et sciences sociales',
  ],
  DEUST: ['Mathematiques / Informatique / Physique', 'Biologie / Chimie / Geologie'],
  CI: [
    'Genie Eco-Energetique et Environnement Industriel',
    'Genie electronique et Informatique industrielle', 'Genie civil',
    'Ingenierie des systemes telecoms',
    'Genie des procedes de l energie et de l environnement',
    'Genie des procedes et materiaux ceramiques', 'Ingenierie du multimedia',
    'Genie des systemes de telecommunications et reseaux', 'Genie informatique',
    'Genie des systemes electroniques et automatique',
    'Genie industriel et logistique', 'Ingenierie de l information',
    'Genie Mecatronique', 'Genie des Systemes Embarques et Informatique Industrielle',
    'Genie environnement', 'Genie Energetique et Electrique',
    'Management des telecoms', 'Genie logistique et transport',
    'Methodes Informatiques Appliquees a la Gestion des Entreprises',
    'Ingenierie des Automatismes et Informatique Industrielle', 'Genie Mineral',
    'Ingenierie informatique', 'Ingenierie logicielle',
  ],
};

// cle = cle i18n deja presente dans fr.json / ar.json (section candidat.parcours)
export const TYPES_DIPLOME = [
  { code: 'BAC',   cle: 'candidat.parcours.BAC',   defaut: 'Baccalaureat',  options: OPTIONS.BAC },
  { code: 'DUT',   cle: 'candidat.parcours.DUT',   defaut: 'DUT',           options: OPTIONS.DUT },
  { code: 'DEUG',  cle: 'candidat.parcours.DEUG',  defaut: 'DEUG',          options: OPTIONS.DEUG },
  { code: 'DEUST', cle: 'candidat.parcours.DEUST', defaut: 'DEUST',         options: OPTIONS.DEUST },
  { code: 'CI',    cle: 'candidat.parcours.CI',    defaut: 'Cycle ingenieur', options: OPTIONS.CI },
  { code: 'BTS',   cle: 'candidat.parcours.BTS',   defaut: 'BTS',           options: null },
  { code: 'DTS',   cle: 'candidat.parcours.DTS',   defaut: 'DTS',           options: null },
  { code: 'LICENCE', cle: 'candidat.parcours.LICENCE', defaut: 'Licence',   options: null },
  { code: 'LICENCE_PROFESSIONNELLE', cle: 'candidat.parcours.LICENCE_PROFESSIONNELLE', defaut: 'Licence professionnelle', options: null },
  { code: 'MASTER', cle: 'candidat.parcours.MASTER', defaut: 'Master',      options: null },
  { code: 'MASTER_SPECIALISE', cle: 'candidat.parcours.MASTER_SPECIALISE', defaut: 'Master specialise', options: null },
  { code: 'MASTER_EN_SCIENCE_TECHNIQUE', cle: 'candidat.parcours.MASTER_EN_SCIENCE_TECHNIQUE', defaut: 'Master sciences et techniques', options: null },
  { code: 'DOCTORATE_EN_MEDICINE', cle: 'candidat.parcours.DOCTORATE_EN_MEDICINE', defaut: 'Doctorat en medecine', options: null },
];

// Les noms de champs sont EXACTEMENT ceux de DiplomeRequest cote backend,
// car candidatApi.formulaireDiplome envoie chaque cle telle quelle.
export const DIPLOME_VIDE = {
  type: '', specialite: '', intitule: '', dateCommission: '',
  mention: '', etablissement: '', ville: '', province: '', pays: 'Maroc', moyenGenerale: '',
};