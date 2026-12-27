import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import PdfIcon from '@mui/icons-material/PictureAsPdfOutlined';
import TableIcon from '@mui/icons-material/TableChartOutlined';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import SearchBar from '../../components/SearchBar';
import useListePaginee from '../../hooks/useListePaginee';
import { getDossiers, getStatistiques, telechargerRegistre } from '../../api/scolariteApi';
import { formaterDate } from './dates';

function Filtre({ libelle, tous, valeur, choix, onChange }) {
  return (
    <TextField select size="small" label={libelle} value={valeur} onChange={(e) => onChange(e.target.value)}
      sx={{ minWidth: 210 }} slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}>
      <MenuItem value="">{tous}</MenuItem>
      {choix.map(([id, titre]) => <MenuItem key={id} value={id}>{titre}</MenuItem>)}
    </TextField>
  );
}

/** /scolarite/registre : les doctorants inscrits (dossier valide), avec export Excel et PDF. */
export default function Registre() {
  const { t, i18n } = useTranslation();
  const col = (cle) => t(`scolarite.colonnes.${cle}`);
  const navigate = useNavigate();
  const [formations, setFormations] = useState([]);
  const [ced, setCed] = useState('');
  const [formation, setFormation] = useState('');
  const [texte, setTexte] = useState('');
  const [recherche, setRecherche] = useState('');
  const [erreur, setErreur] = useState('');

  // On propose seulement les formations qui ont des dossiers.
  useEffect(() => {
    getStatistiques().then((s) => setFormations(s.formations)).catch(() => setErreur('erreur_filtres'));
  }, []);

  const charger = useCallback(
    (limit, offset) => getDossiers({ recherche, valider: true, ced: ced || undefined, formation: formation || undefined }, limit, offset),
    [recherche, ced, formation],
  );
  const liste = useListePaginee(charger);
  const { changerPage, limit } = liste;

  useEffect(() => {
    if (texte === recherche) return undefined;
    const attente = setTimeout(() => {
      setRecherche(texte);
      changerPage(limit, 0);
    }, 300);
    return () => clearTimeout(attente);
  }, [texte, recherche, changerPage, limit]);

  const ceds = [...new Map(formations.map((f) => [f.cedId, f.ced]))];
  const formationsDuCed = formations.filter((f) => !ced || f.cedId === ced).map((f) => [f.id, f.titre]);

  function telecharger(format) {
    setErreur('');
    telechargerRegistre(format, { recherche, ced, formation })
      .catch(() => setErreur('erreur_export'));
  }

  const colonnes = [
    { cle: 'date', libelle: col('depose_le'), rendu: (d) => formaterDate(d.dateDiposeDossier, i18n.language) },
    { cle: 'cne', libelle: col('cne'), rendu: (d) => <strong>{d.candidat.cne}</strong> },
    { cle: 'candidat', libelle: col('doctorant'), rendu: (d) => `${d.candidat.nom} ${d.candidat.prenom}` },
    { cle: 'sujet', libelle: col('sujet'), rendu: (d) => d.sujet.titre },
    { cle: 'directeur', libelle: col('directeur'), rendu: (d) => d.sujet.directeurThese },
    { cle: 'formation', libelle: col('formation'), rendu: (d) => d.sujet.formationDoctorale },
    { cle: 'ced', libelle: col('ced'), rendu: (d) => d.sujet.ced },
  ];

  const vide = liste.chargement || liste.count === 0;

  return (
    <>
      <Stack direction={{ xs: 'column', md: 'row' }} sx={{ gap: 2, justifyContent: 'space-between', alignItems: { md: 'flex-start' }, mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1">{t('scolarite.menu.registre')}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 560 }}>
            {t('scolarite.registre.texte')}
          </Typography>
        </Box>
        <Stack direction="row" sx={{ gap: 1, flexShrink: 0 }}>
          <Button variant="contained" startIcon={<TableIcon />} disabled={vide} onClick={() => telecharger('csv')}>Excel</Button>
          <Button variant="outlined" startIcon={<PdfIcon />} disabled={vide} onClick={() => telecharger('pdf')}>PDF</Button>
        </Stack>
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} sx={{ gap: 2, mb: 2 }}>
        <Box sx={{ flexGrow: 1 }}>
          <SearchBar valeur={texte} onChange={setTexte} placeholder={t('scolarite.recherche')} />
        </Box>
        <Filtre libelle={col('ced')} tous={t('scolarite.registre.tous_ced')} valeur={ced} choix={ceds}
          onChange={(v) => { setCed(v); setFormation(''); changerPage(limit, 0); }} />
        <Filtre libelle={col('formation')} tous={t('scolarite.registre.toutes_formations')} valeur={formation} choix={formationsDuCed}
          onChange={(v) => { setFormation(v); changerPage(limit, 0); }} />
      </Stack>

      <Alert type="error" message={erreur ? t(`scolarite.registre.${erreur}`) : liste.erreur && t('scolarite.liste.erreur')} />
      <DataTable
        colonnes={colonnes}
        lignes={liste.lignes}
        chargement={liste.chargement}
        messageVide={recherche || ced || formation ? t('scolarite.registre.vide_filtre') : t('scolarite.registre.vide')}
        onRowClick={(d) => navigate(`/scolarite/dossiers/${d.id}`)}
      />
      <Pagination count={liste.count} limit={limit} offset={liste.offset} onChange={changerPage} />
    </>
  );
}
