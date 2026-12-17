import { useTranslation } from 'react-i18next';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import PrintIcon from '@mui/icons-material/Print';

// En attendant GET /api/get-candidat-profile/{id}
const CANDIDAT = {
  nom: 'Amrani', prenom: 'Salma', cin: 'CD100001', cne: 'R130000001',
  telephone: '0611111111', adresse: '12 rue Atlas, Fes', pays: 'Maroc',
};

function Ligne({ etiquette, valeur }) {
  return (
    <Stack direction="row" spacing={2} sx={{ py: 0.75 }}>
      <Typography sx={{ minWidth: 220, color: 'text.secondary' }}>{etiquette}</Typography>
      <Typography sx={{ fontWeight: 500 }}>{valeur}</Typography>
    </Stack>
  );
}

export default function Profil() {
  const { t } = useTranslation();

  return (
    <Paper sx={{ p: 3 }}>
      <Stack direction="row" sx={{ alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>
          {t('candidat.profil', 'Mon profil')}
        </Typography>
        <Button
          variant="outlined"
          startIcon={<PrintIcon />}
          onClick={() => window.print()}
          sx={{ '@media print': { display: 'none' } }}
        >
          {t('candidat.pages.imprimer', 'Imprimer')}
        </Button>
      </Stack>

      <Typography variant="subtitle1" gutterBottom>
        {t('candidat.informations_personnels', 'Informations personnelles')}
      </Typography>
      <Divider sx={{ mb: 1 }} />

      <Ligne etiquette={t('candidat.info_perso.Nom', 'Nom')} valeur={CANDIDAT.nom} />
      <Ligne etiquette={t('candidat.info_perso.Prenom', 'Prenom')} valeur={CANDIDAT.prenom} />
      <Ligne etiquette={t('candidat.info_perso.CIN', 'CIN')} valeur={CANDIDAT.cin} />
      <Ligne etiquette={t('candidat.info_perso.CNE', 'CNE')} valeur={CANDIDAT.cne} />
      <Ligne etiquette={t('candidat.info_perso.telephone', 'Telephone')} valeur={CANDIDAT.telephone} />
      <Ligne etiquette={t('candidat.info_perso.adresse_residence', 'Adresse')} valeur={CANDIDAT.adresse} />
      <Ligne etiquette={t('candidat.info_perso.Pays', 'Pays')} valeur={CANDIDAT.pays} />

      <Typography variant="subtitle1" sx={{ mt: 3 }} gutterBottom>
        {t('candidat.parcours.parcours', 'Parcours')}
      </Typography>
      <Divider sx={{ mb: 1 }} />
      <Typography color="text.secondary">
        {t('candidat.pages.aucun_diplome', 'Aucun diplome enregistre.')}
      </Typography>
    </Paper>
  );
}