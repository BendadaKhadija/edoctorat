import { useMemo, useState } from 'react';

import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';

import { messageErreur } from '../../api/axios';
import { getResultatsLabo, validerResultatLabo } from '../../api/laboApi';
import ConfirmDialog from '../../components/ConfirmDialog';
import { BadgeDecision, BadgeEtat } from '../personnel/Badge';
import { libelleStatut } from '../personnel/statuts';
import { colonneCandidat, colonneSujet, filtreSujet, nomCandidat, texteCandidat } from '../personnel/colonnes';
import TableauFiltrable from '../personnel/TableauFiltrable';
import useListe from '../personnel/useListe';
import PageLabo from './PageLabo';

const FILTRES = [
  filtreSujet,
  { cle: 'decision', libelle: 'Décision', valeur: (ligne) => libelleStatut(ligne.decision) },
  { cle: 'validation', libelle: 'Validation', valeur: (ligne) => (ligne.valider ? 'Validé' : 'À valider') },
];
const EXPORT = {
  nom: 'resultats-laboratoire',
  colonnes: [['Nom', (l) => l.candidat?.nom], ['Prénom', (l) => l.candidat?.prenom], ['CNE', (l) => l.candidat?.cne], ['Sujet', (l) => l.sujet?.titre], ['Note dossier', (l) => l.noteDossier], ['Note écrite', (l) => l.noteEcrite], ['Note orale', (l) => l.noteEntretien], ['Décision', (l) => libelleStatut(l.decision)], ['Validé', (l) => (l.valider ? 'Oui' : 'Non')]],
};

export default function ResultatsLabo() {
  const { lignes, setLignes, chargement, erreur, setErreur } = useListe(
    getResultatsLabo, 'Impossible de charger les résultats du laboratoire.'
  );
  const [aValider, setAValider] = useState(null);
  const [validationEnCours, setValidationEnCours] = useState(false);
  const [notification, setNotification] = useState('');

  const colonnes = useMemo(() => [
    colonneCandidat,
    colonneSujet,
    { cle: 'noteDossier', libelle: 'Note dossier' },
    { cle: 'noteEntretien', libelle: 'Note entretien' },
    { cle: 'decision', libelle: 'Décision', rendu: (item) => <BadgeDecision decision={item.decision} /> },
    {
      cle: 'valider',
      libelle: 'Validation',
      rendu: (item) => {
        if (item.valider) return <BadgeEtat actif oui="Validé" />;
        if (!item.decision) return <BadgeEtat non="Décision en attente" />;
        return (
          <Button
            size="small"
            variant="outlined"
            aria-label={`Valider le résultat de ${nomCandidat(item)}`}
            onClick={() => setAValider(item)}
          >
            Valider
          </Button>
        );
      },
    },
  ], []);

  async function confirmerValidation() {
    if (!aValider || validationEnCours) return;
    setValidationEnCours(true);
    setNotification('');
    try {
      const miseAJour = await validerResultatLabo(aValider.id);
      setLignes((valeurs) => valeurs.map((item) => (item.id === miseAJour.id ? miseAJour : item)));
      setErreur('');
      setNotification(`Résultat de ${nomCandidat(miseAJour)} validé.`);
    } catch (cause) {
      setErreur(messageErreur(cause, 'Impossible de valider ce résultat.'));
    } finally {
      setAValider(null);
      setValidationEnCours(false);
    }
  }

  return (
    <PageLabo
      icone={<AssessmentOutlinedIcon />}
      titre="Résultats"
      description="Choisissez un sujet pour voir ses résultats, puis validez les décisions des commissions."
    >
      {notification && <Alert severity="success" onClose={() => setNotification('')}>{notification}</Alert>}
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <TableauFiltrable
        colonnes={colonnes}
        lignes={lignes}
        chargement={chargement}
        texte={texteCandidat}
        placeholder="Nom, CNE ou sujet"
        filtres={FILTRES}
        exporter={EXPORT}
        messageVide="Aucun résultat enregistré pour ce laboratoire."
      />
      <ConfirmDialog
        ouvert={Boolean(aValider)}
        titre="Valider le résultat"
        message={aValider
          ? `${nomCandidat(aValider)} — ${libelleStatut(aValider.decision)}. Après validation, les notes et la décision ne peuvent plus être modifiées.`
          : ''}
        texteConfirmer="Valider définitivement"
        onConfirmer={confirmerValidation}
        onAnnuler={() => !validationEnCours && setAValider(null)}
      />
    </PageLabo>
  );
}
