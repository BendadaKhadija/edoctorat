import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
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

const fichier = (chemin) => (chemin ? `${API_URL}/media/${chemin}` : undefined);
const date = (iso) => (iso ? new Date(`${iso}T00:00`).toLocaleDateString('fr-FR') : '-');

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
  const { id } = useParams();
  const [detail, setDetail] = useState(null);
  const [recues, setRecues] = useState([]);
  const [remarque, setRemarque] = useState('');
  const [message, setMessage] = useState(null); // { type, texte }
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
      .catch((e) => actif && setMessage({ type: 'error', texte: messageErreur(e, 'Impossible de charger le dossier.') }));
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
      setMessage({ type: 'success', texte: succes });
    } catch (e) {
      setMessage({ type: 'error', texte: messageErreur(e) });
    } finally {
      setEnvoi(false);
    }
  }

  if (!detail) return message ? <Alert type="error" message={message.texte} /> : <Loader />;

  const { dossier, candidat, diplomes, pieces, periodeOuverte } = detail;
  const complet = recues.length === pieces.length;
  const bloque = envoi || !periodeOuverte;

  const cocher = (code) =>
    setRecues((r) => (r.includes(code) ? r.filter((c) => c !== code) : [...r, code]));

  return (
    <>
      <Button component={RouterLink} to="/scolarite/dossiers" startIcon={<ArrowBackIcon />} sx={{ mb: 1 }}>
        Tous les dossiers
      </Button>
      <Alert type={message?.type} message={message?.texte} onFermer={() => setMessage(null)} />
      {!periodeOuverte && (
        <Alert type="warning" message="La période d'inscription est fermée : le dossier est en lecture seule. Le directeur de pôle fixe les dates dans le calendrier." />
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
                  <Chip label={`CNE ${candidat.cne}`} color="primary" variant="outlined" />
                  <Chip label={dossier.valider ? 'Dossier validé' : 'À contrôler'} color={dossier.valider ? 'success' : 'warning'} />
                </Stack>
              </Box>
            </Stack>

            <Grid container spacing={2.5}>
              <Grid size={12}><Info nom="Sujet de thèse">{dossier.sujet.titre}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom="Directeur de thèse">{dossier.sujet.directeurThese}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom="Laboratoire">{dossier.sujet.laboratoire}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom="Formation doctorale">{dossier.sujet.formationDoctorale}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom="CED">{dossier.sujet.ced}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom="CIN">{candidat.cin}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom="Date de naissance">{date(candidat.dateDeNaissance)}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom="Email">{candidat.email}</Info></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Info nom="Téléphone">{candidat.telCandidat}</Info></Grid>
            </Grid>

            <Typography variant="h6" component="h2" sx={{ mt: 4, mb: 1 }}>Diplômes et fichiers en ligne</Typography>
            {candidat.pathCv && <Link href={fichier(candidat.pathCv)} target="_blank" rel="noreferrer">Curriculum vitae</Link>}
            {diplomes.length === 0 && <Typography color="text.secondary">Le candidat n'a enregistré aucun diplôme.</Typography>}
            {diplomes.map((d) => (
              <Box key={d.id} sx={{ py: 1.5, borderTop: 1, borderColor: 'divider', mt: 1 }}>
                <Typography sx={{ fontWeight: 600 }}>{d.type} : {d.intitule}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {d.etablissement}, {date(d.dateCommission)}, mention {d.mention}, moyenne {d.moyen_generale}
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
                <Typography variant="h6" component="h2">Pièces reçues au guichet</Typography>
                <Typography variant="body2" color="text.secondary">
                  {complet ? 'Le dossier est complet.' : 'Cochez chaque pièce remise par le doctorant.'}
                </Typography>
              </Box>
            </Stack>

            <Stack>
              {pieces.map((p) => (
                <Stack key={p.code} direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', borderTop: 1, borderColor: 'divider' }}>
                  <FormControlLabel
                    label={p.libelle}
                    control={<Checkbox color="success" checked={recues.includes(p.code)} onChange={() => cocher(p.code)} />}
                    disabled={bloque || dossier.valider}
                  />
                  {p.enLigne && <Chip size="small" variant="outlined" label="En ligne" />}
                </Stack>
              ))}
            </Stack>

            {dossier.remarque && (
              <Typography variant="body2" sx={{ mt: 2 }}><strong>Dernière remarque :</strong> {dossier.remarque}</Typography>
            )}

            {dossier.valider ? (
              <Stack spacing={1.5} sx={{ mt: 3 }}>
                <Typography>Déposé le {date(dossier.dateDiposeDossier)}.</Typography>
                <Button variant="contained" size="large" startIcon={<PrintIcon />}
                  onClick={() => telechargerRecu(id, candidat.cne)
                    .catch(() => setMessage({ type: 'error', texte: 'Impossible de télécharger le reçu.' }))}>
                  Télécharger le reçu
                </Button>
                <Button color="inherit" disabled={bloque} onClick={() => setAnnulation(true)}>Annuler la validation</Button>
              </Stack>
            ) : (
              <Stack spacing={1.5} sx={{ mt: 3 }}>
                <TextField label="Remarque (facultatif)" value={remarque} onChange={(e) => setRemarque(e.target.value)}
                  multiline minRows={2} disabled={bloque} slotProps={{ htmlInput: { maxLength: 120 } }} />
                <Button variant="contained" color="success" size="large" disabled={bloque || !complet}
                  onClick={() => enregistrer(true, recues, 'Dossier validé. Vous pouvez télécharger le reçu.')}>
                  Valider le dossier
                </Button>
                {!complet && (
                  <Button variant="outlined" disabled={bloque}
                    onClick={() => enregistrer(false, recues, 'Dossier gardé en attente, les pièces manquantes sont notées.')}>
                    Garder en attente
                  </Button>
                )}
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>

      <ConfirmDialog
        ouvert={annulation}
        titre="Annuler la validation ?"
        message="Le dossier redevient « À contrôler » et le reçu ne sera plus disponible."
        texteConfirmer="Annuler la validation"
        texteAnnuler="Garder validé"
        onConfirmer={() => {
          setAnnulation(false);
          enregistrer(false, pieces.map((p) => p.code), 'La validation est annulée.');
        }}
        onAnnuler={() => setAnnulation(false)}
      />
    </>
  );
}
