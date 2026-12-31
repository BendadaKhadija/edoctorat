import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import Alert from '@mui/material/Alert';

import { getInscritsLabo } from '../../api/laboApi';
import { dateCourte } from '../personnel/alertes';
import { BadgeEtat } from '../personnel/Badge';
import { colonneCandidat, colonneSujet, filtreSujet, texteCandidat } from '../personnel/colonnes';
import TableauFiltrable from '../personnel/TableauFiltrable';
import useListe from '../personnel/useListe';
import PageLabo from './PageLabo';

const FILTRES = [
  filtreSujet,
  { cle: 'statut', libelle: 'Statut', valeur: (ligne) => (ligne.valider ? 'Validée' : 'En attente') },
];
const EXPORT = {
  nom: 'inscrits-laboratoire',
  colonnes: [['Nom', (l) => l.candidat?.nom], ['Prénom', (l) => l.candidat?.prenom], ['CNE', (l) => l.candidat?.cne], ['Sujet', (l) => l.sujet?.titre], ['Date de dépôt', (l) => dateCourte(l.dateDiposeDossier)], ['Statut', (l) => (l.valider ? 'Validée' : 'En attente')]],
};
const COLONNES = [
  colonneCandidat,
  colonneSujet,
  { cle: 'dateDiposeDossier', libelle: 'Date de dépôt', rendu: (ligne) => dateCourte(ligne.dateDiposeDossier) },
  { cle: 'valider', libelle: 'Statut', rendu: (ligne) => <BadgeEtat actif={ligne.valider} oui="Validée" non="En attente" /> },
];

export default function InscritsLabo() {
  const { lignes, chargement, erreur } = useListe(getInscritsLabo, 'Impossible de charger les inscriptions du laboratoire.');

  return (
    <PageLabo
      icone={<HowToRegOutlinedIcon />}
      titre="Candidats inscrits"
      description="Les inscriptions en doctorat aux sujets du laboratoire."
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <TableauFiltrable
        colonnes={COLONNES}
        lignes={lignes}
        chargement={chargement}
        texte={texteCandidat}
        placeholder="Nom, CNE ou sujet"
        filtres={FILTRES}
        exporter={EXPORT}
        messageVide="Aucune inscription pour ce laboratoire."
      />
    </PageLabo>
  );
}
