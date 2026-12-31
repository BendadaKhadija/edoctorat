import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import Alert from '@mui/material/Alert';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { messageErreur } from '../../api/axios';
import { BadgeDecision } from '../personnel/Badge';
import TableauFiltrable from '../personnel/TableauFiltrable';
import { getCommissionsProfesseur, getEvaluationsProfesseur } from '../../api/professeurApi';
import { chargerToutesLesPages } from './pagination';
import DataTable from '../../components/DataTable';
import CommissionProgress from './CommissionProgress';
import { PageProfesseur } from './PageProfesseur';

function dateFr(date) {
  if (!date) return '—';
  const valeur = new Date(`${date}T00:00:00`);
  return Number.isNaN(valeur.getTime())
    ? '—'
    : valeur.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

const nomMembre = (professeur) => [professeur.prenom, professeur.nom].filter(Boolean).join(' ');
const texteCommission = (c) => [
  dateFr(c.dateCommission), c.lieu, ...(c.professeurs || []).map(nomMembre), ...(c.sujets || []).map((s) => s.titre),
].join(' ');
const FILTRES = [{
  cle: 'periode',
  libelle: 'Période',
  valeur: (c) => (c.dateCommission >= new Date().toLocaleDateString('sv-SE') ? 'À venir' : 'Passée'),
}];

export default function Commissions() {
  const { commissionId } = useParams();
  const [commissions, setCommissions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  // Candidats examinés par la commission ouverte (un par couple candidat / sujet)
  const [candidats, setCandidats] = useState([]);
  const [chargementCandidats, setChargementCandidats] = useState(false);

  useEffect(() => {
    if (!commissionId) return undefined;
    const controleur = new AbortController();
    let actif = true;
    setChargementCandidats(true);
    chargerToutesLesPages(
      (pageLimit, pageOffset, signal) => getEvaluationsProfesseur(pageLimit, pageOffset, signal, { commissionId }),
      controleur.signal
    )
      .then((lignes) => {
        if (!actif) return;
        setCandidats([...lignes]
          .sort((a, b) => (a.sujet?.titre || '').localeCompare(b.sujet?.titre || '', 'fr')));
      })
      .catch((cause) => {
        if (!actif || cause?.code === 'ERR_CANCELED') return;
        setCandidats([]);
        setErreur(messageErreur(cause, 'Impossible de charger les candidats de la commission.'));
      })
      .finally(() => {
        if (actif) setChargementCandidats(false);
      });
    return () => {
      actif = false;
      controleur.abort();
    };
  }, [commissionId]);

  useEffect(() => {
    const controleur = new AbortController();
    let actif = true;
    setChargement(true);
    chargerToutesLesPages(getCommissionsProfesseur, controleur.signal)
      .then((toutes) => {
        if (!actif) return;
        setCommissions(toutes);
        setErreur('');
      })
      .catch((cause) => {
        if (!actif || cause?.code === 'ERR_CANCELED') return;
        setCommissions([]);
        setErreur(messageErreur(cause, 'Impossible de charger vos commissions.'));
      })
      .finally(() => {
        if (actif) setChargement(false);
      });
    return () => {
      actif = false;
      controleur.abort();
    };
  }, []);

  const colonnes = useMemo(() => [
    { cle: 'dateCommission', libelle: 'Date', rendu: (c) => dateFr(c.dateCommission) },
    { cle: 'heure', libelle: 'Heure', rendu: (c) => c.heure ? String(c.heure).slice(0, 5) : '—' },
    { cle: 'lieu', libelle: 'Lieu', rendu: (c) => c.lieu || '—' },
    {
      cle: 'professeurs',
      libelle: 'Membres',
      rendu: (c) => (c.professeurs || []).map((p) => (
        <Typography key={p.id} variant="body2" sx={{ whiteSpace: 'nowrap' }}>{nomMembre(p)}</Typography>
      )),
    },
    {
      cle: 'sujets',
      libelle: 'Sujets',
      rendu: (c) => (
        <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
          {(c.sujets || []).map((sujet) => (
            <Chip
              key={sujet.id}
              size="small"
              component={Link}
              clickable
              to={`/professeur/commissions/${c.id}/sujets/${sujet.id}`}
              label={sujet.titre}
              variant="outlined"
              sx={{ height: 'auto', minHeight: 26, '& .MuiChip-label': { whiteSpace: 'normal', py: 0.5 } }}
            />
          ))}
          {!c.sujets?.length && <Typography variant="body2" color="text.secondary">Aucun sujet</Typography>}
        </Stack>
      ),
    },
    {
      cle: 'action',
      libelle: 'Action',
      rendu: (c) => (
        <Button
          component={Link}
          to={`/professeur/commissions/${c.id}`}
          size="small"
          endIcon={<ArrowForwardOutlinedIcon />}
        >
          Consulter
        </Button>
      ),
    },
  ], []);

  if (commissionId) {
    const commission = commissions.find((item) => String(item.id) === String(commissionId));
    return (
      <PageProfesseur
        icone={<EventNoteOutlinedIcon />}
        titre="Candidats de la commission"
        description={commission ? `${dateFr(commission.dateCommission)} · ${commission.lieu || 'Lieu non renseigné'}` : `Commission ${commissionId}`}
      >
        <CommissionProgress etapeActive={2} />
        {erreur && <Alert severity="error">{erreur}</Alert>}
        <Paper variant="outlined" sx={{ p: { xs: 1, sm: 2 } }}>
          <DataTable
            colonnes={[
              {
                cle: 'candidat',
                libelle: 'Candidat',
                rendu: (ligne) => (
                  <Stack>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {[ligne.candidat?.prenom, ligne.candidat?.nom].filter(Boolean).join(' ') || '—'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">{ligne.candidat?.cne || ''}</Typography>
                  </Stack>
                ),
              },
              { cle: 'sujet', libelle: 'Sujet', rendu: (ligne) => ligne.sujet?.titre || '—' },
              { cle: 'noteDossier', libelle: 'Note de dossier', rendu: (ligne) => ligne.noteDossier ?? '—' },
              {
                cle: 'decision',
                libelle: 'Décision',
                rendu: (ligne) => <BadgeDecision decision={ligne.decision} />,
              },
              {
                cle: 'action',
                libelle: 'Actions',
                rendu: (ligne) => (
                  <Stack direction="row" spacing={1}>
                    <Button
                      component={Link}
                      to={`/professeur/candidats/${ligne.candidat?.id}`}
                      size="small"
                    >
                      Dossier
                    </Button>
                    <Button
                      component={Link}
                      to={`/professeur/commissions/${commissionId}/sujets/${ligne.sujet?.id}`}
                      size="small"
                      variant="outlined"
                      endIcon={<ArrowForwardOutlinedIcon />}
                    >
                      Examiner
                    </Button>
                  </Stack>
                ),
              },
            ]}
            lignes={candidats}
            chargement={chargement || chargementCandidats}
            messageVide="Aucun candidat n'a postulé aux sujets de cette commission."
          />
        </Paper>
      </PageProfesseur>
    );
  }

  return (
    <PageProfesseur
      icone={<EventNoteOutlinedIcon />}
      titre="Mes commissions"
      description="Consultez les commissions auxquelles vous participez."
    >
      <CommissionProgress etapeActive={0} />
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <TableauFiltrable
        colonnes={colonnes}
        lignes={commissions}
        chargement={chargement}
        texte={texteCommission}
        placeholder="Lieu, membre ou sujet"
        filtres={FILTRES}
        messageVide="Aucune commission associée à votre compte."
      />
    </PageProfesseur>
  );
}
