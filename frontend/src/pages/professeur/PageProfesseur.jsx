import Stack from '@mui/material/Stack';

import EnTetePage from '../personnel/EnTetePage';

export function PageProfesseur({ children, ...enTete }) {
  return (
    <Stack spacing={{ xs: 2, md: 3 }}>
      <EnTetePage espace="Espace professeur" {...enTete} />
      {children}
    </Stack>
  );
}
