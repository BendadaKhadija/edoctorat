import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import { getCalendrier } from '../../api/publicApi';
import EnTete from './EnTete';
import usePublicData from './usePublicData';

/** 'en cours' / 'a venir' / 'termine' selon la date du jour (format AAAA-MM-JJ). */
function statut(ligne, aujourdhui) {
  if (aujourdhui < ligne.dateDebut) return <Chip label="A venir" size="small" />;
  if (aujourdhui > ligne.dateFin) return <Chip label="Termine" size="small" variant="outlined" />;
  return <Chip label="En cours" size="small" color="success" />;
}

const formater = (date) => new Date(date).toLocaleDateString('fr-FR');

/** /home/calendrier : GET /api/get-calendrier/, une table pour les candidats et une pour les profs. */
export default function Calendrier() {
  const { t } = useTranslation();
  const { donnees: etapes, chargement, erreur } = usePublicData(getCalendrier);
  const [aujourdhui] = useState(() => new Date().toISOString().slice(0, 10)); // calcule une seule fois

  const colonnes = [
    { cle: 'action', libelle: 'Etape' },
    { cle: 'dateDebut', libelle: 'Debut', rendu: (l) => formater(l.dateDebut) },
    { cle: 'dateFin', libelle: 'Fin', rendu: (l) => formater(l.dateFin) },
    { cle: 'statut', libelle: 'Statut', rendu: (l) => statut(l, aujourdhui) },
  ];

  const tables = [
    { pour: 'candidat', titre: t('home.calendrier.calendrier-doctorant', 'Calendrier doctorant et candidat') },
    { pour: 'professeur', titre: t('home.calendrier.calendrier-prof', 'Calendrier professeur') },
  ];

  return (
    <>
      <EnTete titre={t('home.calendrier.calendrier', 'Calendrier')} />
      <Container maxWidth="lg">
        {erreur && <Alert type="error" message={erreur} />}
        {tables.map((table) => (
          <div key={table.pour}>
            <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>{table.titre}</Typography>
            <DataTable
              colonnes={colonnes}
              lignes={etapes.filter((e) => e.pour === table.pour)}
              chargement={chargement}
              messageVide="Aucune date pour le moment."
            />
          </div>
        ))}
      </Container>
    </>
  );
}
