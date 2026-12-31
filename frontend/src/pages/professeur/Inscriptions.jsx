import { useMemo } from 'react';

import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import Alert from '@mui/material/Alert';

import { getInscriptionsProfesseur, getPvSujet } from '../../api/professeurApi';
import { dateCourte } from '../personnel/alertes';
import { BadgeEtat } from '../personnel/Badge';
import BoutonsPv from '../personnel/BoutonsPv';
import { colonneCandidat, colonneSujet, filtreSujet, texteCandidat } from '../personnel/colonnes';
import TableauFiltrable from '../personnel/TableauFiltrable';
import useListe from '../personnel/useListe';
import { PageProfesseur } from './PageProfesseur';

const FILTRES = [
  filtreSujet,
  { cle: 'statut', libelle: 'Statut', valeur: (ligne) => (ligne.valider ? 'Validée' : 'En attente') },
];
const EXPORT = {
  nom: 'mes-inscriptions',
  colonnes: [['Nom', (l) => l.candidat?.nom], ['Prénom', (l) => l.candidat?.prenom], ['CNE', (l) => l.candidat?.cne], ['Sujet', (l) => l.sujet?.titre], ['Date de dépôt', (l) => dateCourte(l.dateDiposeDossier)], ['Statut', (l) => (l.valider ? 'Validée' : 'En attente')]],
};

export default function Inscriptions() {
  const { lignes, chargement, erreur, setErreur } = useListe(
    getInscriptionsProfesseur, 'Impossible de charger les inscriptions.'
  );
  const colonnes = useMemo(() => [
    colonneCandidat,
    colonneSujet,
    { cle: 'dateDiposeDossier', libelle: 'Date de dépôt', rendu: (ligne) => dateCourte(ligne.dateDiposeDossier) },
    { cle: 'valider', libelle: 'Statut', rendu: (ligne) => <BadgeEtat actif={ligne.valider} oui="Validée" non="En attente" /> },
    {
      cle: 'pv',
      libelle: 'Procès-verbal du sujet',
      rendu: ({ sujet }) => sujet && (
        <BoutonsPv
          charger={(langue) => getPvSujet(sujet.id, undefined, langue)}
          nomFichier={`pv-sujet-${sujet.id}`}
          precision={sujet.titre}
          onErreur={setErreur}
        />
      ),
    },
  ], [setErreur]);

  return (
    <PageProfesseur
      icone={<HowToRegOutlinedIcon />}
      titre="Mes inscriptions"
      description="Les doctorants inscrits à vos sujets."
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <TableauFiltrable
        colonnes={colonnes}
        lignes={lignes}
        chargement={chargement}
        texte={texteCandidat}
        placeholder="Nom, CNE ou sujet"
        filtres={FILTRES}
        exporter={EXPORT}
        messageVide="Aucune inscription à vos sujets."
      />
    </PageProfesseur>
  );
}
