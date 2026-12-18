import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import SearchBar from '../../components/SearchBar';
import { getMesCandidatures, getSujetsPublies, postuler } from '../../api/candidatApi';
import { messageErreur } from '../../api/axios';

export default function Postuler() {
  const { t } = useTranslation();
  const [recherche, setRecherche] = useState('');
  const [limit, setLimit] = useState(5);
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState({ count: 0, results: [] });
  const [dejaPostules, setDejaPostules] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [succes, setSucces] = useState('');
  const [erreur, setErreur] = useState('');

  // La liste vient du backend : c'est lui qui pagine et qui filtre.
  // Le delai de 300 ms evite un appel a chaque lettre tapee.
  useEffect(() => {
    const minuteur = setTimeout(() => {
      setChargement(true);
      getSujetsPublies({ limit, offset, recherche: recherche || undefined })
        .then(setPage)
        .catch((e) => setErreur(messageErreur(e)))
        .finally(() => setChargement(false));
    }, 300);
    return () => clearTimeout(minuteur);
  }, [limit, offset, recherche]);

  // Mes candidatures : sert a desactiver le bouton des sujets deja choisis.
  const rechargerCandidatures = useCallback(() => {
    getMesCandidatures()
      .then((liste) => setDejaPostules(liste.map((c) => c.sujet.id)))
      .catch(() => {});
  }, []);

  useEffect(() => { rechargerCandidatures(); }, [rechargerCandidatures]);

  function envoyerCandidature(sujet) {
    setErreur('');
    setSucces('');
    postuler(sujet.id)
      .then(() => {
        setSucces(t('candidat.pages.candidature_envoyee', 'Votre candidature a ete enregistree.'));
        rechargerCandidatures();
      })
      .catch((e) => setErreur(messageErreur(e)));
  }

  const colonnes = [
    { cle: 'titre', libelle: t('candidat.parcours_.sujet', 'Sujet') },
    {
      cle: 'professeur',
      libelle: t('candidat.parcours_.professeur', 'Directeur de these'),
      rendu: (s) => `${s.professeur?.prenom ?? ''} ${s.professeur?.nom ?? ''}`.trim() || '—',
    },
    {
      cle: 'formation',
      libelle: t('candidat.parcours_.formation doctorale', 'Formation doctorale'),
      rendu: (s) => s.formationDoctorale?.titre ?? '—',
    },
    {
      cle: 'actions',
      libelle: '',
      rendu: (s) => {
        const deja = dejaPostules.includes(s.id);
        return (
          <Button size="small" variant="contained" disabled={deja}
                  onClick={() => envoyerCandidature(s)}>
            {deja
              ? t('candidat.pages.deja_postule', 'Deja postule')
              : t('candidat.postuler', 'Postuler')}
          </Button>
        );
      },
    },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {t('candidat.postuler', 'Postuler')}
      </Typography>

      <Alert type="success" message={succes} onFermer={() => setSucces('')} />
      <Alert type="error" message={erreur} onFermer={() => setErreur('')} />

      <Box sx={{ mb: 2 }}>
        <SearchBar
          valeur={recherche}
          onChange={(valeur) => { setRecherche(valeur); setOffset(0); }}
          placeholder={t('candidat.postuler_details.conseil_1', 'Rechercher un sujet...')}
        />
      </Box>

      {chargement && <LinearProgress sx={{ mb: 1 }} />}

      <DataTable
        colonnes={colonnes}
        lignes={page.results}
        messageVide={t('commun.aucun_resultat', 'Aucun resultat')}
      />

      <Pagination
        count={page.count}
        limit={limit}
        offset={offset}
        onChange={(nouveauLimit, nouvelOffset) => { setLimit(nouveauLimit); setOffset(nouvelOffset); }}
      />
    </Paper>
  );
}