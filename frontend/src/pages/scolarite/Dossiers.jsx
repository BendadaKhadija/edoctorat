import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import SearchBar from '../../components/SearchBar';
import useListePaginee from '../../hooks/useListePaginee';
import { getDossiers } from '../../api/scolariteApi';
import { estIncomplet, traduireRemarque } from './remarque';

const ETATS = { attente: false, valides: true, tous: undefined };

/** /scolarite/dossiers : on tape le CNE du doctorant au guichet, puis on ouvre son dossier. */
export default function Dossiers() {
  const { t } = useTranslation();
  const col = (cle) => t(`scolarite.colonnes.${cle}`);
  const navigate = useNavigate();
  const [parametres] = useSearchParams();
  const demandee = parametres.get('recherche') ?? '';   // recherche faite depuis le tableau de bord
  const [texte, setTexte] = useState(demandee);
  const [recherche, setRecherche] = useState(demandee);
  const [etat, setEtat] = useState(demandee ? 'tous' : 'attente');

  const charger = useCallback(
    (limit, offset) => getDossiers({ recherche, valider: ETATS[etat] }, limit, offset),
    [recherche, etat],
  );
  const liste = useListePaginee(charger);
  const { changerPage, limit } = liste;

  // On attend une petite pause dans la frappe avant d'appeler le backend.
  useEffect(() => {
    if (texte === recherche) return undefined;
    const attente = setTimeout(() => {
      setRecherche(texte);
      changerPage(limit, 0);
    }, 300);
    return () => clearTimeout(attente);
  }, [texte, recherche, changerPage, limit]);

  const colonnes = [
    { cle: 'cne', libelle: col('cne'), rendu: (d) => <strong>{d.candidat.cne}</strong> },
    { cle: 'candidat', libelle: col('doctorant'), rendu: (d) => `${d.candidat.nom} ${d.candidat.prenom}` },
    { cle: 'sujet', libelle: col('sujet'), rendu: (d) => d.sujet.titre },
    { cle: 'formation', libelle: col('formation'), rendu: (d) => d.sujet.formationDoctorale },
    { cle: 'remarque', libelle: col('remarque'), rendu: (d) => traduireRemarque(d.remarque, t) },
    {
      cle: 'valider',
      libelle: col('etat'),
      rendu: (d) => {
        if (d.valider) return <Chip size="small" label={t('scolarite.etats.VALIDE')} color="success" />;
        return estIncomplet(d.remarque)
          ? <Chip size="small" label={t('scolarite.etats.INCOMPLET')} color="warning" />
          : <Chip size="small" label={t('scolarite.etats.A_CONTROLER')} color="primary" variant="outlined" />;
      },
    },
  ];

  return (
    <>
      <Typography variant="h4" component="h1">{t('scolarite.menu.dossiers')}</Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 3, maxWidth: 640 }}>
        {t('scolarite.liste.texte')}
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2, justifyContent: 'space-between' }}>
        <Box sx={{ flexGrow: 1 }}>
          <SearchBar valeur={texte} onChange={setTexte} placeholder={t('scolarite.recherche')} />
        </Box>
        <ToggleButtonGroup exclusive size="small" color="primary" value={etat} aria-label={t('scolarite.liste.filtre')}
          onChange={(e, choix) => {
            if (!choix) return;
            setEtat(choix);
            changerPage(limit, 0);
          }}>
          <ToggleButton value="attente">{t('scolarite.etats_pluriel.A_CONTROLER')}</ToggleButton>
          <ToggleButton value="valides">{t('scolarite.etats_pluriel.VALIDE')}</ToggleButton>
          <ToggleButton value="tous">{t('scolarite.liste.tous')}</ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <Alert type="error" message={liste.erreur && t('scolarite.liste.erreur')} />
      <DataTable
        colonnes={colonnes}
        lignes={liste.lignes}
        chargement={liste.chargement}
        messageVide={recherche ? t('scolarite.liste.vide_recherche', { recherche }) : t('scolarite.liste.vide')}
        onRowClick={(d) => navigate(`/scolarite/dossiers/${d.id}`)}
      />
      <Pagination count={liste.count} limit={limit} offset={liste.offset} onChange={changerPage} />
    </>
  );
}
