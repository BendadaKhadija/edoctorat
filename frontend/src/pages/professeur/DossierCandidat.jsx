import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';

import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';
import Typography from '@mui/material/Typography';

import { messageErreur } from '../../api/axios';
import { getDossierCandidat } from '../../api/professeurApi';
import Loader from '../../components/Loader';
import { urlMedia } from '../personnel/photo';
import VisionneuseDocument from '../personnel/VisionneuseDocument';
import '../personnel/espace.css';
import { PageProfesseur } from './PageProfesseur';

/** Page : gabarit de l'espace ; retour : la liste des candidats de cet espace. */
export default function DossierCandidat({ Page = PageProfesseur, retour = '/professeur/candidats' }) {
  const { candidatId } = useParams();
  const [dossier, setDossier] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    if (!candidatId) {
      setChargement(false);
      setErreur('');
      return;
    }
    const controleur = new AbortController();
    let actif = true;
    setChargement(true);
    getDossierCandidat(candidatId, controleur.signal)
      .then((data) => {
        if (actif) {
          setDossier(data);
          setErreur('');
        }
      })
      .catch((cause) => {
        if (!actif || cause?.code === 'ERR_CANCELED') return;
        setDossier(null);
        setErreur(messageErreur(cause, 'Impossible de charger le dossier du candidat.'));
      })
      .finally(() => {
        if (actif) setChargement(false);
      });
    return () => {
      actif = false;
      controleur.abort();
    };
  }, [candidatId]);

  return (
    <Page
      icone={<FolderOpenOutlinedIcon />}
      titre="Dossier du candidat"
      description="Informations, diplômes et documents déposés par le candidat."
      actions={<Button component={RouterLink} to={retour}>Retour aux candidats</Button>}
    >
      {chargement && <Loader />}
      {erreur && <Alert severity="error">{erreur}</Alert>}
      {!candidatId && (
        <Alert severity="info">
          Choisissez un candidat dans « Mes candidats » puis cliquez sur « Consulter » pour ouvrir son dossier.{' '}
          <RouterLink to={retour}>Ouvrir Mes candidats</RouterLink>
        </Alert>
      )}
      {dossier && (
        <Stack spacing={2}>
          <Card variant="outlined">
            <CardContent>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between' }}>
                <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                  <Avatar src={urlMedia(dossier.pathPhoto)} alt="" sx={{ width: 64, height: 64, bgcolor: 'primary.main' }}>
                    {dossier.prenom?.charAt(0)}
                  </Avatar>
                  <Stack spacing={0.5}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {[dossier.prenom, dossier.nom].filter(Boolean).join(' ') || 'Candidat'}
                  </Typography>
                  <Typography color="text.secondary">CNE : {dossier.cne || '—'} · CIN : {dossier.cin || '—'}</Typography>
                  <Typography color="text.secondary">{dossier.email || '—'} · {dossier.telephone || '—'}</Typography>
                </Stack>
                </Stack>
                <Chip
                  label={dossier.etatDossier === 1 ? 'Dossier validé' : 'Dossier en attente'}
                  color={dossier.etatDossier === 1 ? 'success' : 'warning'}
                  variant="outlined"
                />
              </Stack>
            </CardContent>
          </Card>
          <Stack direction="row" spacing={1}>
            {dossier.pathCv
              ? <VisionneuseDocument chemin={dossier.pathCv} titre={`CV de ${dossier.prenom} ${dossier.nom}`} libelle="Voir le CV" />
              : <Typography variant="body2" color="text.secondary">Aucun CV déposé.</Typography>}
          </Stack>
          {dossier.diplomes?.length > 0 && (
            <Card variant="outlined">
              <CardContent sx={{ p: 3 }}>
                <Typography component="h2" variant="h6" gutterBottom>Parcours académique</Typography>
                <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
                  {dossier.diplomes.map((diplome, n) => (
                    <Box
                      component="li"
                      key={diplome.id}
                      sx={{ position: 'relative', pl: 4, pb: 3, '&:not(:last-child)::before': { content: '""', position: 'absolute', left: 8, top: 14, bottom: -6, width: 2, bgcolor: 'divider' } }}
                    >
                      <Box aria-hidden="true" className="es-point" style={{ '--n': n }} sx={{ position: 'absolute', left: 0, top: 4, width: 18, height: 18, borderRadius: '50%', bgcolor: 'primary.main', border: '4px solid', borderColor: 'background.paper', boxShadow: 1 }} />
                      <Typography sx={{ fontWeight: 700 }}>{diplome.intitule}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {[diplome.etablissement, diplome.ville].filter(Boolean).join(', ') || 'Établissement non renseigné'}
                      </Typography>
                      <Typography variant="body2">
                        Moyenne {diplome.moyenGenerale ?? '—'}/20{diplome.mention && `, mention ${diplome.mention.replace('Tres', 'Très').toLowerCase()}`}
                      </Typography>
                      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mt: 1 }}>
                        {(diplome.annexes || []).map((annexe) => (
                          <VisionneuseDocument key={annexe.id} chemin={annexe.pathFile} titre={annexe.titre || annexe.type} libelle={annexe.titre || annexe.type} />
                        ))}
                      </Stack>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          )}
          {!dossier.diplomes?.length && (
            <Alert severity="info">Aucun diplôme n’est enregistré dans ce dossier.</Alert>
          )}
        </Stack>
      )}
    </Page>
  );
}
