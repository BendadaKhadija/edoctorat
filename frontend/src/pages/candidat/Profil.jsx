import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import PrintIcon from '@mui/icons-material/Print';

import Alert from '../../components/Alert';
import { getMesInfos, getMonParcours } from '../../api/candidatApi';
import { API_URL, messageErreur } from '../../api/axios';
import { TYPES_DIPLOME } from './diplomes';

function Ligne({ etiquette, valeur }) {
  return (
    <Stack direction="row" spacing={2} sx={{ py: 0.75 }}>
      <Typography sx={{ minWidth: { xs: 120, sm: 220 }, color: 'text.secondary' }}>{etiquette}</Typography>
      <Typography sx={{ fontWeight: 500 }}>{valeur || '\u2014'}</Typography>
    </Stack>
  );
}

export default function Profil() {
  const { t } = useTranslation();
  const [candidat, setCandidat] = useState(null);
  const [diplomes, setDiplomes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    Promise.all([getMesInfos(), getMonParcours()])
      .then(([infos, parcours]) => { setCandidat(infos); setDiplomes(parcours); })
      .catch((e) => setErreur(messageErreur(e)))
      .finally(() => setChargement(false));
  }, []);

  function libelleType(code) {
    const ty = TYPES_DIPLOME.find((x) => x.code === code);
    return ty ? t(ty.cle, ty.defaut) : (code ?? '\u2014');
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Stack direction="row" sx={{ alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>
          {t('candidat.profil', 'Mon profil')}
        </Typography>
        <Button
          variant="outlined"
          startIcon={<PrintIcon />}
          onClick={() => window.print()}
          sx={{ '@media print': { display: 'none' } }}
        >
          {t('candidat.pages.imprimer', 'Imprimer')}
        </Button>
      </Stack>

      <Alert type="error" message={erreur} onFermer={() => setErreur('')} />
      {chargement && <LinearProgress sx={{ mb: 1 }} />}

      {candidat && (
        <>
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 2 }}>
            <Avatar
              sx={{ width: 72, height: 72 }}
              src={candidat.pathPhoto ? `${API_URL}/media/${candidat.pathPhoto}` : undefined}
            />
            <div>
              <Typography variant="h6">{`${candidat.prenom ?? ''} ${candidat.nom ?? ''}`.trim()}</Typography>
              <Typography color="text.secondary">{candidat.email}</Typography>
              {candidat.pathCv && (
                <Link href={`${API_URL}/media/${candidat.pathCv}`} target="_blank" rel="noreferrer">
                  {t('commun.televerser_cv', 'CV')}
                </Link>
              )}
            </div>
          </Stack>

          <Typography variant="subtitle1" gutterBottom>
            {t('candidat.informations_personnels', 'Informations personnelles')}
          </Typography>
          <Divider sx={{ mb: 1 }} />

          <Ligne etiquette={t('candidat.info_perso.Nom', 'Nom')} valeur={candidat.nom} />
          <Ligne etiquette={t('candidat.info_perso.Prenom', 'Prenom')} valeur={candidat.prenom} />
          <Ligne etiquette={t('candidat.info_perso.nom_ar', 'Nom en arabe')} valeur={candidat.nomCandidatAr} />
          <Ligne etiquette={t('candidat.info_perso.prenom_ar', 'Prenom en arabe')} valeur={candidat.prenomCandidatAr} />
          <Ligne etiquette={t('candidat.info_perso.CIN', 'CIN')} valeur={candidat.cin} />
          <Ligne etiquette={t('candidat.info_perso.CNE', 'CNE')} valeur={candidat.cne} />
          <Ligne etiquette={t('candidat.info_perso.date_naissance', 'Date de naissance')} valeur={candidat.dateDeNaissance} />
          <Ligne etiquette={t('candidat.info_perso.ville_naissance', 'Ville de naissance')} valeur={candidat.villeDeNaissance} />
          <Ligne etiquette={t('candidat.info_perso.sexe', 'Sexe')} valeur={candidat.sexe} />
          <Ligne etiquette={t('candidat.info_perso.telephone', 'Telephone')} valeur={candidat.telCandidat} />
          <Ligne etiquette={t('candidat.info_perso.adresse_residence', 'Adresse')} valeur={candidat.adresse} />
          <Ligne etiquette={t('candidat.info_perso.ville', 'Ville')} valeur={candidat.ville} />
          <Ligne etiquette={t('candidat.info_perso.Pays', 'Pays')} valeur={candidat.pays} />
          <Ligne etiquette={t('candidat.info_perso.academie', 'Academie')} valeur={candidat.academie} />
          <Ligne
            etiquette={t('candidat.info_perso.situation_familiale', 'Situation familiale')}
            valeur={candidat.situation_familiale}
          />

          <Typography variant="subtitle1" sx={{ mt: 3 }} gutterBottom>
            {t('candidat.parcours.parcours', 'Parcours')}
          </Typography>
          <Divider sx={{ mb: 1 }} />

          {diplomes.length === 0 ? (
            <Typography color="text.secondary">
              {t('candidat.pages.aucun_diplome', 'Aucun diplome enregistre.')}
            </Typography>
          ) : (
            <Stack spacing={1}>
              {diplomes.map((d) => (
                <div key={d.id}>
                  <Typography sx={{ fontWeight: 500 }}>
                    {`${libelleType(d.type)} \u2014 ${d.intitule ?? ''}`}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {[d.etablissement, d.ville, d.dateCommission, d.mention]
                      .filter(Boolean).join(' \u2022 ')}
                  </Typography>
                  <Stack direction="row" spacing={2} sx={{ mt: 0.5 }}>
                    {(d.annexes ?? []).map((a) => (
                      <Link key={a.id} href={`${API_URL}/media/${a.pathFile}`} target="_blank" rel="noreferrer">
                        {a.titre || a.typeAnnexe}
                      </Link>
                    ))}
                  </Stack>
                </div>
              ))}
            </Stack>
          )}
        </>
      )}
    </Paper>
  );
}
