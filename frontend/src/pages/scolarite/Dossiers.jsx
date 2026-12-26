import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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

const ETATS = { attente: false, valides: true, tous: undefined };

/** /scolarite/dossiers : on tape le CNE du doctorant au guichet, puis on ouvre son dossier. */
export default function Dossiers() {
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
    { cle: 'cne', libelle: 'CNE', rendu: (d) => <strong>{d.candidat.cne}</strong> },
    { cle: 'candidat', libelle: 'Doctorant', rendu: (d) => `${d.candidat.nom} ${d.candidat.prenom}` },
    { cle: 'sujet', libelle: 'Sujet de thèse', rendu: (d) => d.sujet.titre },
    { cle: 'formation', libelle: 'Formation doctorale', rendu: (d) => d.sujet.formationDoctorale },
    { cle: 'remarque', libelle: 'Remarque', rendu: (d) => d.remarque ?? '' },
    {
      cle: 'valider',
      libelle: 'État',
      rendu: (d) => {
        if (d.valider) return <Chip size="small" label="Validé" color="success" />;
        // « Manque : ... » : le dossier est deja passe au guichet (voir ScolariteService).
        return d.remarque?.startsWith('Manque')
          ? <Chip size="small" label="Incomplet" color="warning" />
          : <Chip size="small" label="À contrôler" color="primary" variant="outlined" />;
      },
    },
  ];

  return (
    <>
      <Typography variant="h4" component="h1">Dossiers d'inscription</Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 3, maxWidth: 640 }}>
        Cherchez le doctorant par CNE ou par nom, puis ouvrez son dossier pour contrôler les pièces.
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2, justifyContent: 'space-between' }}>
        <Box sx={{ flexGrow: 1 }}>
          <SearchBar valeur={texte} onChange={setTexte} placeholder="CNE ou nom du doctorant" />
        </Box>
        <ToggleButtonGroup exclusive size="small" color="primary" value={etat} aria-label="État des dossiers"
          onChange={(e, choix) => {
            if (!choix) return;
            setEtat(choix);
            changerPage(limit, 0);
          }}>
          <ToggleButton value="attente">À contrôler</ToggleButton>
          <ToggleButton value="valides">Validés</ToggleButton>
          <ToggleButton value="tous">Tous</ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <Alert type="error" message={liste.erreur} />
      <DataTable
        colonnes={colonnes}
        lignes={liste.lignes}
        chargement={liste.chargement}
        messageVide={recherche ? `Aucun dossier pour « ${recherche} ».` : 'Aucun dossier dans cette liste.'}
        onRowClick={(d) => navigate(`/scolarite/dossiers/${d.id}`)}
      />
      <Pagination count={liste.count} limit={limit} offset={liste.offset} onChange={changerPage} />
    </>
  );
}
