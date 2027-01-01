import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export const nomCandidat = (ligne) => [ligne.candidat?.prenom, ligne.candidat?.nom].filter(Boolean).join(' ') || '—';

export const colonneCandidat = {
  cle: 'candidat',
  libelle: 'Candidat',
  rendu: (ligne) => (
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>{nomCandidat(ligne)}</Typography>
      <Typography variant="caption" color="text.secondary">{ligne.candidat?.cne || '—'}</Typography>
    </Box>
  ),
};

export const colonneSujet = { cle: 'sujet', libelle: 'Sujet', rendu: (ligne) => ligne.sujet?.titre || '—' };

/** Texte parcouru par la recherche dans les listes de candidats. */
export const texteCandidat = (ligne) => [nomCandidat(ligne), ligne.candidat?.cne, ligne.sujet?.titre, ligne.professeur].join(' ');

export const filtreSujet = { cle: 'sujet', libelle: 'Sujet', valeur: (ligne) => ligne.sujet?.titre };
