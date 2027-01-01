import Button from '@mui/material/Button';

import './hublots.css';

/** Bouton MUI arrondi : au survol, un rond fonce grandit et le remplit. */
export default function Bouton({ className = '', ...autres }) {
  return <Button className={`hb-bouton ${className}`} {...autres} />;
}
