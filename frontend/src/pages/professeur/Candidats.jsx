import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';

import { getCandidatsProfesseur } from '../../api/professeurApi';
import { BadgeDecision } from '../personnel/Badge';
import { libelleStatut } from '../personnel/statuts';
import { marquerVues } from '../personnel/candidaturesVues';
import { colonneCandidat, colonneSujet, filtreSujet, texteCandidat } from '../personnel/colonnes';
import TableauFiltrable from '../personnel/TableauFiltrable';
import useListe from '../personnel/useListe';
import { PageProfesseur } from './PageProfesseur';

const FILTRES = [
  filtreSujet,
  { cle: 'statut', libelle: 'Statut', valeur: (ligne) => libelleStatut(ligne.resultat?.decision) },
];
const EXPORT = {
  nom: 'mes-candidats',
  colonnes: [['Nom', (l) => l.candidat?.nom], ['Prénom', (l) => l.candidat?.prenom], ['CNE', (l) => l.candidat?.cne], ['Sujet', (l) => l.sujet?.titre], ['Statut', (l) => libelleStatut(l.resultat?.decision)]],
};
const COLONNES = [
  colonneCandidat,
  colonneSujet,
  { cle: 'professeur', libelle: 'Directeur du sujet', rendu: (ligne) => ligne.professeur || '—' },
  { cle: 'resultat', libelle: 'Statut', rendu: (ligne) => <BadgeDecision decision={ligne.resultat?.decision} /> },
  {
    cle: 'dossier',
    libelle: 'Dossier',
    rendu: (ligne) => (
      <Button component={Link} to={`/professeur/candidats/${ligne.candidat?.id}`} disabled={!ligne.candidat?.id} size="small">
        Consulter
      </Button>
    ),
  },
];

export default function Candidats() {
  const { lignes, chargement, erreur } = useListe(getCandidatsProfesseur, 'Impossible de charger les candidats.');

  // Ouvrir la liste, c'est avoir vu les nouvelles candidatures
  useEffect(() => {
    if (!chargement && !erreur) marquerVues('professeur', lignes);
  }, [lignes, chargement, erreur]);

  return (
    <PageProfesseur
      icone={<GroupsOutlinedIcon />}
      titre="Mes candidats"
      description="Les candidats à vos sujets et ceux des commissions dont vous êtes membre."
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
        messageVide="Aucun candidat pour vos sujets ni pour vos commissions."
      />
    </PageProfesseur>
  );
}
