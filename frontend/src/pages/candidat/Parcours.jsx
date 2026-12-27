import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import AddIcon from '@mui/icons-material/Add';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import Alert from '../../components/Alert';
import ConfirmDialog from '../../components/ConfirmDialog';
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

/** Du plus ancien au plus recent : le bac en haut, le dernier diplome en bas. */
function parDate(a, b) {
  if (!a.dateCommission) return 1;          // sans date : rejete a la fin
  if (!b.dateCommission) return -1;
  return a.dateCommission.localeCompare(b.dateCommission);
}

/**
 * Un jalon de la frise : la pastille est posee sur le trait vertical.
 * insetInlineStart (et non left) pour que la frise passe a droite en arabe.
 */
function Jalon({ diplome, libelleType, formaterAnnee, t, onModifier, onSupprimer }) {
  const lieu = [diplome.etablissement, diplome.ville, diplome.pays].filter(Boolean).join(' \u00b7 ');
  const annexes = diplome.annexes ?? [];

  return (
    <Box component="li" sx={{ position: 'relative', pb: 3 }}>
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          insetInlineStart: '-37px',
          top: 14,
          width: 18,
          height: 18,
          borderRadius: '50%',
          bgcolor: 'primary.main',
          border: '3px solid',
          borderColor: 'background.paper',
        }}
      />
      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          sx={{ gap: 1, justifyContent: 'space-between', alignItems: { sm: 'flex-start' } }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" sx={{ gap: 1, alignItems: 'baseline', flexWrap: 'wrap' }}>
              <Typography variant="h6" component="h3">{libelleType(diplome.type)}</Typography>
              <Typography variant="body2" color="text.secondary">
                {formaterAnnee(diplome.dateCommission)}
              </Typography>
            </Stack>
            {diplome.intitule && <Typography>{diplome.intitule}</Typography>}
            {diplome.specialite && (
              <Typography variant="body2" color="text.secondary">{diplome.specialite}</Typography>
            )}
            {lieu && <Typography variant="body2" color="text.secondary">{lieu}</Typography>}
          </Box>

          {/* La note, bien visible : c est ce qu on regarde en premier sur un parcours. */}
          <Stack sx={{ alignItems: { sm: 'flex-end' }, flexShrink: 0 }}>
            {diplome.moyen_generale != null && (
              <Typography sx={{ fontSize: 26, fontWeight: 700, lineHeight: 1.1 }}>
                {diplome.moyen_generale}
                <Box component="span" sx={{ fontSize: 15, fontWeight: 400, color: 'text.secondary' }}>
                  {' '}/ 20
                </Box>
              </Typography>
            )}
            {diplome.mention && <Chip size="small" label={diplome.mention} sx={{ mt: 0.5 }} />}
          </Stack>
        </Stack>

        {annexes.length > 0 && (
          <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap', mt: 1.5 }}>
            {annexes.map((a) => (
              <Link key={a.id} href={`${API_URL}/media/${a.pathFile}`} target="_blank" rel="noreferrer">
                {a.titre || a.typeAnnexe}
              </Link>
            ))}
          </Stack>
        )}

        <Stack direction="row" sx={{ gap: 1, mt: 1.5 }}>
          <Button size="small" onClick={() => onModifier(diplome)}>
            {t('commun.modifier', 'Modifier')}
          </Button>
          <Button size="small" color="error" onClick={() => onSupprimer(diplome)}>
            {t('commun.retirer', 'Supprimer')}
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}

export default function Parcours() {
  const { t, i18n } = useTranslation();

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

  function formaterAnnee(date) {
    if (!date) return t('candidat.parcours_.date_inconnue', 'Date non renseignee');
    return new Date(date).toLocaleDateString(i18n.language === 'ar' ? 'ar-MA' : 'fr-FR');
  }

  const frise = [...diplomes].sort(parDate);

  return (
    <Paper sx={{ p: 3 }}>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 2, mb: 2 }}>
        <Typography variant="h5" component="h1" sx={{ flexGrow: 1 }}>
          {t('candidat.parcours.parcours', 'Mon parcours')}
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={ouvrirAjout}>
          {t('candidat.pages.ajouter_diplome', 'Ajouter un diplome')}
        </Button>
      </Stack>

      <Alert type="success" message={message} onFermer={() => setMessage('')} />
      <Alert type="error" message={erreur} onFermer={() => setErreur('')} />

      {chargement && <LinearProgress sx={{ mb: 1 }} />}

      {frise.length === 0 && !chargement && (
        <Typography color="text.secondary">
          {t('candidat.pages.aucun_diplome', 'Aucun diplome enregistre.')}
        </Typography>
      )}

      {frise.length > 0 && (
        <Box
          component="ol"
          sx={{
            listStyle: 'none',
            m: 0,
            p: 0,
            mt: 1,
            borderInlineStart: '2px solid',
            borderColor: 'divider',
            marginInlineStart: '9px',
            paddingInlineStart: '24px',
            paddingBlockStart: '4px',
          }}
        >
          {frise.map((d) => (
            <Jalon
              key={d.id}
              diplome={d}
              libelleType={libelleType}
              formaterAnnee={formaterAnnee}
              t={t}
              onModifier={ouvrirModification}
              onSupprimer={setASupprimer}
            />
          ))}
        </Box>
      )}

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
