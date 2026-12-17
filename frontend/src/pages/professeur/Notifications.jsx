import { useEffect, useMemo, useState } from 'react';

import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';

import { messageErreur } from '../../api/axios';
import { getCommissionsProfesseur, getSelectionCommission } from '../../api/professeurApi';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import { chargerToutesLesPages } from './pagination';
import { PageProfesseur } from './PageProfesseur';
import { convocationsDepuisSelection } from './notificationsModel';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [count, setCount] = useState(0);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    const controleur = new AbortController();
    let actif = true;

    chargerToutesLesPages(
      (pageLimit, pageOffset, signal) => getCommissionsProfesseur(
        pageLimit,
        pageOffset,
        signal
      ),
      controleur.signal
    ).then(async (commissions) => {
      const sujets = commissions.flatMap((commission) => (
        (commission.sujets ?? []).map((sujet) => ({ commission, sujet }))
      ));
      const selections = [];
      for (let index = 0; index < sujets.length; index += 5) {
        const lot = await Promise.all(sujets.slice(index, index + 5).map(
          async ({ commission, sujet }) => ({
            commission,
            sujet,
            selection: await getSelectionCommission(
              commission.id,
              sujet.id,
              controleur.signal
            ),
          })
        ));
        selections.push(...lot);
      }
      return selections.flatMap(({ commission, sujet, selection }) => (
        convocationsDepuisSelection(selection, commission, sujet)
      ));
    }).then((lignes) => {
      if (!actif) return;
      setNotifications(lignes);
      setCount(lignes.length);
      setErreur('');
    }).catch((cause) => {
      if (!actif || cause?.code === 'ERR_CANCELED') return;
      setNotifications([]);
      setCount(0);
      setErreur(messageErreur(cause, 'Impossible de charger les convocations.'));
    }).finally(() => {
      if (actif) setChargement(false);
    });

    return () => {
      actif = false;
      controleur.abort();
    };
  }, []);

  const colonnes = useMemo(() => [
    { cle: 'candidat', libelle: 'Candidat' },
    { cle: 'cne', libelle: 'CNE' },
    { cle: 'sujet', libelle: 'Sujet' },
    { cle: 'commission', libelle: 'Commission' },
    { cle: 'dateCreation', libelle: 'Créée le' },
    {
      cle: 'etat',
      libelle: 'Notification',
      rendu: (notification) => (
        <Chip
          size="small"
          color="success"
          variant="outlined"
          label={`${notification.etat} · application`}
        />
      ),
    },
  ], []);
  const lignesPage = notifications.slice(offset, offset + limit);

  return (
    <PageProfesseur
      icone={<NotificationsOutlinedIcon />}
      titre="Notifications"
      description="Suivez les convocations applicatives créées pour les candidats des commissions auxquelles vous participez. Aucun email n’est envoyé."
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <Paper variant="outlined" sx={{ p: { xs: 1, sm: 2 } }}>
        <DataTable
          colonnes={colonnes}
          lignes={lignesPage}
          chargement={chargement}
          messageVide="Aucune convocation applicative n’a été créée pour vos commissions."
        />
        <Pagination
          count={count}
          limit={limit}
          offset={offset}
          disabled={chargement}
          onChange={(nouvelleLimite, nouvelOffset) => {
            setLimit(nouvelleLimite);
            setOffset(nouvelOffset);
          }}
        />
      </Paper>
    </PageProfesseur>
  );
}
