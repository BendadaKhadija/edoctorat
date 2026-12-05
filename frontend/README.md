# Frontend — Application React

Responsable du socle : **Personne 3** (création du projet, design, layouts, composants partagés).

## Création du projet (Personne 3, jour 1)

Depuis ce dossier `frontend/` (choisir « Ignore files and continue » quand Vite signale que le dossier n'est pas vide) :

```bash
cd frontend
npm create vite@latest . -- --template react
npm install react-router-dom axios react-i18next i18next
```

## Dossiers et propriétaires

| Dossier | Propriétaire |
| --- | --- |
| `src/pages/pole/`, `src/pages/ced/`, `src/pages/labo/Commissions.jsx` | Personne 1 |
| `src/auth/`, `src/api/axios.js`, `src/pages/auth/`, `src/pages/public/`, `src/pages/scolarite/` | Personne 2 |
| `src/components/`, `src/layouts/`, `src/App.jsx`, `src/pages/candidat/` | Personne 3 |
| `src/pages/professeur/`, `src/pages/labo/` (sauf `Commissions.jsx`) | Personne 4 |

Chaque personne déclare ses routes dans `src/routes/<role>Routes.jsx` ; Personne 3 les importe dans `App.jsx`.

## Lancer

```bash
cd frontend
npm run dev
```
