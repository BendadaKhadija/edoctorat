import { useEffect, useMemo, useState } from 'react';

import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import Alert from '@mui/material/Alert';

import { messageErreur } from '../../api/axios';
import { getCommissionsProfesseur, getPvSujet, getSujetsProfesseur } from '../../api/professeurApi';
import BoutonsPv from '../personnel/BoutonsPv';
import TableauFiltrable from '../personnel/TableauFiltrable';
import { PageProfesseur } from './PageProfesseur';
import { chargerToutesLesPages } from './pagination';
import { lignesPv } from './procesVerbauxModel';

const texteLigne = (ligne) => `${ligne.titre} ${ligne.commission}`;

export default function ProcesVerbaux() {
  const [lignes, setLignes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    const controleur = new AbortController();
    let actif = true;
    Promise.all([
      chargerToutesLesPages(getCommissionsProfesseur, controleur.signal),
      chargerToutesLesPages(getSujetsProfesseur, controleur.signal),
    ]).then(([commissions, sujets]) => {
      if (actif) setLignes(lignesPv(commissions, sujets));
    }).catch((cause) => {
      if (actif && cause?.code !== 'ERR_CANCELED') {
        setErreur(messageErreur(cause, 'Impossible de charger les procès-verbaux.'));
      }
    }).finally(() => {
      if (actif) setChargement(false);
    });
    return () => {
      actif = false;
      controleur.abort();
    };
  }, []);

  const colonnes = useMemo(() => [
    { cle: 'titre', libelle: 'Sujet' },
    { cle: 'commission', libelle: 'Commission' },
    {
      cle: 'pv',
      libelle: 'Procès-verbal',
      rendu: (ligne) => (
        <BoutonsPv
          charger={(langue) => getPvSujet(ligne.sujetId, ligne.commissionId, langue)}
          nomFichier={ligne.commissionId
            ? `pv-commission-${ligne.commissionId}-sujet-${ligne.sujetId}`
            : `pv-sujet-${ligne.sujetId}`}
          precision={ligne.titre}
          onErreur={setErreur}
        />
      ),
    },
  ], []);

  return (
    <PageProfesseur
      icone={<PictureAsPdfOutlinedIcon />}
      titre="Procès-verbaux"
      description="Téléchargez le procès-verbal de chaque sujet, en français ou en arabe."
    >
      {erreur && <Alert severity="error">{erreur}</Alert>}
      <TableauFiltrable
        colonnes={colonnes}
        lignes={lignes}
        chargement={chargement}
        texte={texteLigne}
        placeholder="Sujet ou commission"
        messageVide="Aucun sujet ni commission associé à votre compte."
      />
    </PageProfesseur>
  );
}
