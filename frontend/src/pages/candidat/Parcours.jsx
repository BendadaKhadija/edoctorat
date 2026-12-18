import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import AddIcon from '@mui/icons-material/Add';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import DiplomeForm from './DiplomeForm';
import { DIPLOME_VIDE, TYPES_DIPLOME } from './diplomes';
import { ajouterDiplome, getMonParcours, modifierDiplome, supprimerDiplome } from '../../api/candidatApi';
import { API_URL, messageErreur } from '../../api/axios';

/** Le backend renvoie moyen_generale ; le formulaire envoie moyenGenerale. */
function versFormulaire(d) {
  return {
    type: d.type ?? '',
    specialite: d.specialite ?? '',
    intitule: d.intitule ?? '',
    dateCommission: d.dateCommission ?? '',
    mention: d.mention ?? '',
    etablissement: d.etablissement ?? '',
    ville: d.ville ?? '',
    province: d.province ?? '',
    pays: d.pays ?? 'Maroc',
    moyenGenerale: d.moyen_generale ?? '',
  };
}

export default function Parcours() {
  const { t } = useTranslation();

  const [diplomes, setDiplomes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [brouillon, setBrouillon] = useState(null);   // null = formulaire ferme
  const [enCours, setEnCours] = useState(null);       // id du diplome modifie, null = ajout
  const [fichierDiplome, setFichierDiplome] = useState(null);
  const [fichierReleves, setFichierReleves] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);
  const [enregistrement, setEnregistrement] = useState(false);
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');

  const recharger = useCallback(() => {
    setChargement(true);
    getMonParcours()
      .then(setDiplomes)
      .catch((e) => setErreur(messageErreur(e)))
      .finally(() => setChargement(false));
  }, []);

  useEffect(() => { recharger(); }, [recharger]);

  function ouvrirAjout() {
    setEnCours(null);
    setBrouillon({ ...DIPLOME_VIDE });
    setFichierDiplome(null);
    setFichierReleves(null);
    setErreur('');
  }

  function ouvrirModification(d) {
    setEnCours(d.id);
    setBrouillon(versFormulaire(d));
    setFichierDiplome(null);
    setFichierReleves(null);
    setErreur('');
  }

  function enregistrer() {
    setErreur('');
    setEnregistrement(true);
    const action = enCours
      ? modifierDiplome(enCours, brouillon, fichierDiplome, fichierReleves)
      : ajouterDiplome(brouillon, fichierDiplome, fichierReleves);

    action
      .then(() => {
        setMessage(t('commun.enregistre', 'Enregistre'));
        setBrouillon(null);
        recharger();
      })
      .catch((e) => setErreur(messageErreur(e)))
      .finally(() => setEnregistrement(false));
  }

  function confirmerSuppression() {
    const id = aSupprimer.id;
    setASupprimer(null);
    supprimerDiplome(id)
      .then(() => {
        setMessage(t('commun.enregistre', 'Enregistre'));
        recharger();
      })
      .catch((e) => setErreur(messageErreur(e)));
  }

  function libelleType(code) {
    const ty = TYPES_DIPLOME.find((x) => x.code === code);
    return ty ? t(ty.cle, ty.defaut) : (code ?? '\u2014');
  }

  const colonnes = [
    { cle: 'type', libelle: t('candidat.parcours.type', 'Type'), rendu: (l) => libelleType(l.type) },
    { cle: 'specialite', libelle: t('candidat.parcours.sp\u00e9cialit\u00e9', 'Specialite'),
      rendu: (l) => l.specialite || '\u2014' },
    { cle: 'dateCommission', libelle: t('candidat.parcours.date', 'Date d obtention'),
      rendu: (l) => l.dateCommission ?? '\u2014' },
    { cle: 'mention', libelle: t('candidat.parcours.mention', 'Mention'),
      rendu: (l) => l.mention || '\u2014' },
    { cle: 'etablissement', libelle: t('candidat.parcours.etablissement', 'Etablissement'),
      rendu: (l) => l.etablissement || '\u2014' },
    { cle: 'moyenne', libelle: t('candidat.parcours.moyenne', 'Moyenne generale'),
      rendu: (l) => (l.moyen_generale ?? '\u2014') },
    { cle: 'annexes', libelle: t('commun.documents', 'Documents'),
      rendu: (l) => (
        <Stack spacing={0.5}>
          {(l.annexes ?? []).map((a) => (
            <Link key={a.id} href={`${API_URL}/media/${a.pathFile}`} target="_blank" rel="noreferrer">
              {a.titre || a.typeAnnexe}
            </Link>
          ))}
          {(l.annexes ?? []).length === 0 && '\u2014'}
        </Stack>
      ) },
    { cle: 'actions', libelle: t('candidat.parcours_.action', 'Action'),
      rendu: (l) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" onClick={() => ouvrirModification(l)}>
            {t('commun.modifier', 'Modifier')}
          </Button>
          <Button size="small" color="error" onClick={() => setASupprimer(l)}>
            {t('commun.retirer', 'Supprimer')}
          </Button>
        </Stack>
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
      <Alert type="error" message={erreur} onFermer={() => setErreur('')} />

      {chargement && <LinearProgress sx={{ mb: 1 }} />}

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
            <Button
              variant="contained"
              disabled={!brouillon?.type || enregistrement}
              onClick={enregistrer}
            >
              {t('commun.enregistrer', 'Enregistrer')}
            </Button>
          </>
        }
      >
        {brouillon && (
          <>
            {enregistrement && <LinearProgress sx={{ mb: 2 }} />}
            <DiplomeForm
              valeur={brouillon}
              onChange={setBrouillon}
              fichierDiplome={fichierDiplome}
              onFichierDiplome={setFichierDiplome}
              fichierReleves={fichierReleves}
              onFichierReleves={setFichierReleves}
            />
          </>
        )}
      </Modal>

      <ConfirmDialog
        ouvert={Boolean(aSupprimer)}
        titre={t('commun.retirer', 'Supprimer')}
        message={libelleType(aSupprimer?.type)}
        texteConfirmer={t('commun.retirer', 'Supprimer')}
        danger
        onConfirmer={confirmerSuppression}
        onAnnuler={() => setASupprimer(null)}
      />
    </Paper>
  );
}
