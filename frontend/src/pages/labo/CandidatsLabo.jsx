import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';

import { getCandidatsLabo } from '../../api/laboApi';
import { BadgeDecision } from '../personnel/Badge';
import { libelleStatut } from '../personnel/statuts';
import { marquerVues } from '../personnel/candidaturesVues';
import { colonneCandidat, colonneSujet, filtreSujet, texteCandidat } from '../personnel/colonnes';
import TableauFiltrable from '../personnel/TableauFiltrable';
import useListe from '../personnel/useListe';
import PageLabo from './PageLabo';

const FILTRES = [
  filtreSujet,
  { cle: 'professeur', libelle: 'Professeur', valeur: (ligne) => ligne.professeur },
  { cle: 'statut', libelle: 'Statut', valeur: (ligne) => libelleStatut(ligne.resultat?.decision) },
];
const EXPORT = {
  nom: 'candidats-laboratoire',
  colonnes: [['Nom', (l) => l.candidat?.nom], ['Prénom', (l) => l.candidat?.prenom], ['CNE', (l) => l.candidat?.cne], ['Sujet', (l) => l.sujet?.titre], ['Professeur', (l) => l.professeur], ['Statut', (l) => libelleStatut(l.resultat?.decision)]],
};
const COLONNES = [
  colonneCandidat,
  colonneSujet,
  { cle: 'professeur', libelle: 'Professeur', rendu: (ligne) => ligne.professeur || '—' },
  { cle: 'statut', libelle: 'Statut', rendu: (ligne) => <BadgeDecision decision={ligne.resultat?.decision} /> },
  {
    cle: 'dossier',
    libelle: 'Dossier',
    rendu: (ligne) => (
      <Button component={Link} to={`/directeur-labo/candidats/${ligne.candidat?.id}`} disabled={!ligne.candidat?.id} size="small">
        Consulter
      </Button>
    ),
  },
];

export default function CandidatsLabo() {
  const { lignes, chargement, erreur } = useListe(getCandidatsLabo, 'Impossible de charger les candidats du laboratoire.');

  // Ouvrir la liste, c'est avoir vu les nouvelles candidatures
  useEffect(() => {
    if (!chargement && !erreur) marquerVues('labo', lignes);
  }, [lignes, chargement, erreur]);

  return (
    <PageLabo
      icone={<GroupsOutlinedIcon />}
      titre="Candidats du laboratoire"
      description="Les candidatures aux sujets du laboratoire. Ouvrez un dossier pour voir les diplômes et les documents."
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <TableauFiltrable
        colonnes={COLONNES}
        lignes={lignes}
        chargement={chargement}
        texte={texteCandidat}
        placeholder="Nom, CNE, sujet ou professeur"
        filtres={FILTRES}
        exporter={EXPORT}
        messageVide="Aucune candidature aux sujets du laboratoire."
      />
    </PageLabo>
  );
}
