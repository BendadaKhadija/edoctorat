import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';

import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';
import Typography from '@mui/material/Typography';

import { messageErreur } from '../../api/axios';
import { getDossierCandidat } from '../../api/professeurApi';
import Loader from '../../components/Loader';
import { urlMedia } from '../personnel/photo';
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
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            {dossier.pathCv && (
              <Link href={urlMedia(dossier.pathCv)} target="_blank" rel="noopener">
                Télécharger le CV
              </Link>
            )}
            {dossier.pathPhoto && (
              <Link href={urlMedia(dossier.pathPhoto)} target="_blank" rel="noopener">
                Voir la photo
              </Link>
            )}
            {!dossier.pathCv && !dossier.pathPhoto && (
              <Typography variant="body2" color="text.secondary">Aucun CV ou fichier principal enregistré.</Typography>
            )}
          </Stack>
          {(dossier.diplomes || []).map((diplome) => (
            <Card key={diplome.id} variant="outlined">
              <CardContent>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{diplome.intitule}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {[diplome.type, diplome.specialite, diplome.etablissement, diplome.ville]
                    .filter(Boolean).join(' · ') || 'Informations non renseignées'}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Mention : {diplome.mention || '—'} · Moyenne : {diplome.moyenGenerale ?? '—'}
                </Typography>
                <Stack spacing={0.5} sx={{ mt: 1 }}>
                  {(diplome.annexes || []).map((annexe) => (
                    <Link
                      key={annexe.id}
                      href={urlMedia(annexe.pathFile)}
                      target="_blank"
                      rel="noopener"
                    >
                      {annexe.titre || annexe.type}
                    </Link>
                  ))}
                  {!diplome.annexes?.length && (
                    <Typography variant="body2" color="text.secondary">Aucune annexe enregistrée.</Typography>
                  )}
                </Stack>
              </CardContent>
            </Card>
          ))}
          {!dossier.diplomes?.length && (
            <Alert severity="info">Aucun diplôme n’est enregistré dans ce dossier.</Alert>
          )}
        </Stack>
      )}
    </Page>
  );
}
