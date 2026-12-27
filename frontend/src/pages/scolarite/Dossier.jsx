import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PrintIcon from '@mui/icons-material/PrintOutlined';

import Alert from '../../components/Alert';
import ConfirmDialog from '../../components/ConfirmDialog';
import Loader from '../../components/Loader';
import EtoileProgression from '../../components/zellige/EtoileProgression';
import { API_URL, messageErreur } from '../../api/axios';
import { controlerDossier, getDossier, telechargerRecu } from '../../api/scolariteApi';
import { formaterDate } from './dates';
import { estIncomplet, traduireRemarque } from './remarque';

const fichier = (chemin) => (chemin ? `${API_URL}/media/${chemin}` : undefined);

function Info({ nom, children }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary">{nom}</Typography>
      <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{children || '-'}</Typography>
    </Box>
  );
}

/** /scolarite/dossiers/:id : controle des pieces deposees, validation, recu de depot. */
export default function Dossier() {
  const { t, i18n } = useTranslation();
  const txt = (cle, valeurs) => t(`scolarite.dossier.${cle}`, valeurs);
  const col = (cle) => t(`scolarite.colonnes.${cle}`);
  const date = (iso) => formaterDate(iso, i18n.language);
  const { id } = useParams();
  const [detail, setDetail] = useState(null);
  const [recues, setRecues] = useState([]);
  const [remarque, setRemarque] = useState('');
  const [message, setMessage] = useState(null); // { type, cle, texte } : texte = message du serveur, sinon cle a traduire
  const [envoi, setEnvoi] = useState(false);
  const [annulation, setAnnulation] = useState(false);

  useEffect(() => {
    let actif = true;
    getDossier(id)
      .then((d) => {
        if (!actif) return;
        setDetail(d);
        setRecues(d.dossier.valider ? d.pieces.map((p) => p.code) : []);
      })
      .catch((e) => actif && setMessage({ type: 'error', cle: 'erreur', texte: messageErreur(e, null) }));
    return () => { actif = false; };
  }, [id]);

  async function enregistrer(valider, piecesRecues, succes) {
    setEnvoi(true);
    setMessage(null);
    try {
      const dossier = await controlerDossier(id, { valider, piecesRecues, remarque });
      setDetail((d) => ({ ...d, dossier }));
      setRecues(piecesRecues);
      setRemarque('');
      setMessage({ type: 'success', cle: succes });
    } catch (e) {
      setMessage({ type: 'error', cle: 'erreur_action', texte: messageErreur(e, null) });
    } finally {
      setEnvoi(false);
    }
  }

  const texteMessage = message && (message.texte ?? txt(message.cle));
  if (!detail) return message ? <Alert type="error" message={texteMessage} /> : <Loader />;

  const { dossier, candidat, diplomes, pieces, periodeOuverte } = detail;
  const complet = recues.length === pieces.length;
  const bloque = envoi || !periodeOuverte;

  const cocher = (code) =>
    setRecues((r) => (r.includes(code) ? r.filter((c) => c !== code) : [...r, code]));

  return (
    <>
      <Button component={RouterLink} to="/scolarite/dossiers" startIcon={<ArrowBackIcon sx={{ transform: i18n.language.startsWith('ar') ? 'scaleX(-1)' : undefined }} />} sx={{ mb: 1 }}>
        {txt('retour')}
      </Button>
      <Alert type={message?.type} message={texteMessage} onFermer={() => setMessage(null)} />
      {!periodeOuverte && (
        <Alert type="warning" message={txt('ferme')} />
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Stack direction="row" spacing={2.5} sx={{ alignItems: 'center', mb: 3 }}>
              <Avatar src={fichier(candidat.pathPhoto)} variant="rounded" sx={{ width: 84, height: 84, bgcolor: 'primary.main', fontSize: 30 }}>
                {candidat.prenom.charAt(0)}{candidat.nom.charAt(0)}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h4" component="h1" sx={{ fontSize: { xs: 24, sm: 32 } }}>{candidat.prenom} {candidat.nom}</Typography>
                <Stack direction="row" sx={{ mt: 1, gap: 1, flexWrap: 'wrap' }}>
                  <Chip label={`${col('cne')} : ${candidat.cne}`} color="primary" variant="outlined" />
                  <Chip label={dossier.valider ? txt('valide') : t(`scolarite.etats.${estIncomplet(dossier.remarque) ? 'INCOMPLET' : 'A_CONTROLER'}`)} color={dossier.valider ? 'success' : 'warning'} />
                </Stack>
              </Box>
            </Stack>

            <Grid container spacing={2.5}>
              <Grid size={12}><Info nom={col('sujet')}>{dossier.sujet.titre}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom={col('directeur')}>{dossier.sujet.directeurThese}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom={col('laboratoire')}>{dossier.sujet.laboratoire}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom={col('formation')}>{dossier.sujet.formationDoctorale}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom={col('ced')}>{dossier.sujet.ced}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom={txt('cin')}>{candidat.cin}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom={txt('naissance')}>{date(candidat.dateDeNaissance)}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom={txt('email')}>{candidat.email}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom={txt('telephone')}>{candidat.telCandidat}</Info></Grid>
            </Grid>

            <Typography variant="h6" component="h2" sx={{ mt: 4, mb: 1 }}>{txt('fichiers')}</Typography>
            {candidat.pathCv && <Link href={fichier(candidat.pathCv)} target="_blank" rel="noreferrer">{t('scolarite.pieces.CV')}</Link>}
            {diplomes.length === 0 && <Typography color="text.secondary">{txt('aucun_diplome')}</Typography>}
            {diplomes.map((d) => (
              <Box key={d.id} sx={{ py: 1.5, borderTop: 1, borderColor: 'divider', mt: 1 }}>
                <Typography sx={{ fontWeight: 600 }}>{d.type} : {d.intitule}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {txt('diplome', { etablissement: d.etablissement, date: date(d.dateCommission), mention: d.mention, moyenne: d.moyen_generale })}
                </Typography>
                <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap', mt: 0.5 }}>
                  {d.annexes.map((a) => (
                    <Link key={a.id} href={fichier(a.pathFile)} target="_blank" rel="noreferrer" variant="body2">{a.titre}</Link>
                  ))}
                </Stack>
              </Box>
            ))}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Stack direction="row" spacing={2.5} sx={{ alignItems: 'center', mb: 2 }}>
              <EtoileProgression valeur={recues.length} total={pieces.length} taille={120} />
              <Box>
                <Typography variant="h6" component="h2">{txt('pieces')}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {complet ? txt('complet') : txt('cocher')}
                </Typography>
              </Box>
            </Stack>

            <Stack>
              {pieces.map((p) => (
                <Stack key={p.code} direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', borderTop: 1, borderColor: 'divider' }}>
                  <FormControlLabel
                    label={t(`scolarite.pieces.${p.code}`, p.libelle)}
                    control={<Checkbox color="success" checked={recues.includes(p.code)} onChange={() => cocher(p.code)} />}
                    disabled={bloque || dossier.valider}
                  />
                  {p.enLigne && <Chip size="small" variant="outlined" label={txt('en_ligne')} />}
                </Stack>
              ))}
            </Stack>

            {dossier.remarque && (
              <Typography variant="body2" sx={{ mt: 2 }}><strong>{txt('derniere_remarque')}</strong> {traduireRemarque(dossier.remarque, t)}</Typography>
            )}

            {dossier.valider ? (
              <Stack spacing={1.5} sx={{ mt: 3 }}>
                <Typography>{txt('depose_le', { date: date(dossier.dateDiposeDossier) })}</Typography>
                <Button variant="contained" size="large" startIcon={<PrintIcon />}
                  onClick={() => telechargerRecu(id, candidat.cne)
                    .catch(() => setMessage({ type: 'error', cle: 'erreur_recu' }))}>
                  {txt('recu')}
                </Button>
                <Button color="inherit" disabled={bloque} onClick={() => setAnnulation(true)}>{txt('annuler')}</Button>
              </Stack>
            ) : (
              <Stack spacing={1.5} sx={{ mt: 3 }}>
                <TextField label={txt('remarque')} value={remarque} onChange={(e) => setRemarque(e.target.value)}
                  multiline minRows={2} disabled={bloque} slotProps={{ htmlInput: { maxLength: 120 } }} />
                <Button variant="contained" color="success" size="large" disabled={bloque || !complet}
                  onClick={() => enregistrer(true, recues, 'succes_valide')}>
                  {txt('valider')}
                </Button>
                {!complet && (
                  <Button variant="outlined" disabled={bloque}
                    onClick={() => enregistrer(false, recues, 'succes_attente')}>
                    {txt('attente')}
                  </Button>
                )}
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>

      <ConfirmDialog
        ouvert={annulation}
        titre={txt('confirmer')}
        message={txt('confirmer_texte')}
        texteConfirmer={txt('annuler')}
        texteAnnuler={txt('garder')}
        onConfirmer={() => {
          setAnnulation(false);
          enregistrer(false, pieces.map((p) => p.code), 'succes_annule');
        }}
        onAnnuler={() => setAnnulation(false)}
      />
    </>
  );
}
