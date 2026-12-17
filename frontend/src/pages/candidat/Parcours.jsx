import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import AddIcon from '@mui/icons-material/Add';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import DiplomeForm from './DiplomeForm';
import { DIPLOME_VIDE, TYPES_DIPLOME } from './diplomes';

export default function Parcours() {
  const { t } = useTranslation();

  const [diplomes, setDiplomes] = useState([]);
  const [brouillon, setBrouillon] = useState(null);   // null = formulaire ferme
  const [fichierDiplome, setFichierDiplome] = useState(null);
  const [fichierReleves, setFichierReleves] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);
  const [message, setMessage] = useState('');

  function ouvrirAjout() {
    setBrouillon({ ...DIPLOME_VIDE });
    setFichierDiplome(null);
    setFichierReleves(null);
  }

  function enregistrer() {
    // Plus tard : POST /api/candidat-parcours/ en multipart
    setDiplomes((liste) => [...liste, { ...brouillon, id: Date.now() }]);
    setMessage(t('commun.enregistrer', 'Enregistre'));
    setBrouillon(null);
  }

  function libelleType(code) {
    const ty = TYPES_DIPLOME.find((x) => x.code === code);
    return ty ? t(ty.cle, ty.defaut) : code;
  }

  const colonnes = [
    { cle: 'type', libelle: t('candidat.parcours.type', 'Type'), rendu: (l) => libelleType(l.type) },
    { cle: 'specialite', libelle: t('candidat.parcours.spécialité', 'Specialite'),
      rendu: (l) => l.option || l.specialite || '—' },
    { cle: 'dateObtention', libelle: t('candidat.parcours.date', 'Date d obtention') },
    { cle: 'mention', libelle: t('candidat.parcours.mention', 'Mention') },
    { cle: 'etablissement', libelle: t('candidat.parcours.etablissement', 'Etablissement') },
    { cle: 'actions', libelle: t('candidat.parcours_.action', 'Action'),
      rendu: (l) => (
        <Button size="small" color="error" onClick={() => setASupprimer(l)}>
          {t('commun.retirer', 'Supprimer')}
        </Button>
      ) },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Stack direction="row" sx={{ alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>
          {t('candidat.parcours.parcours', 'Mon parcours')}
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={ouvrirAjout}>
             {t('candidat.pages.ajouter_diplome', 'Ajouter un diplome')}
        </Button>
      </Stack>

      <Alert type="success" message={message} onFermer={() => setMessage('')} />

      <DataTable
        colonnes={colonnes}
        lignes={diplomes}
         messageVide={t('candidat.pages.aucun_diplome', 'Aucun diplome enregistre.')}
      />

      <Modal
        ouvert={Boolean(brouillon)}
        titre={t('candidat.parcours.diplome', 'Diplome')}
        largeur="md"
        onFermer={() => setBrouillon(null)}
        actions={
          <>
            <Button onClick={() => setBrouillon(null)}>{t('commun.annuler', 'Annuler')}</Button>
            <Button variant="contained" disabled={!brouillon?.type} onClick={enregistrer}>
              {t('commun.enregistrer', 'Enregistrer')}
            </Button>
          </>
        }
      >
        {brouillon && (
          <DiplomeForm
            valeur={brouillon}
            onChange={setBrouillon}
            fichierDiplome={fichierDiplome}
            onFichierDiplome={setFichierDiplome}
            fichierReleves={fichierReleves}
            onFichierReleves={setFichierReleves}
          />
        )}
      </Modal>

      <ConfirmDialog
        ouvert={Boolean(aSupprimer)}
        titre={t('commun.retirer', 'Supprimer')}
        message={libelleType(aSupprimer?.type)}
        texteConfirmer={t('commun.retirer', 'Supprimer')}
        danger
        onConfirmer={() => {
          setDiplomes((liste) => liste.filter((d) => d.id !== aSupprimer.id));
          setASupprimer(null);
        }}
        onAnnuler={() => setASupprimer(null)}
      />
    </Paper>
  );
}