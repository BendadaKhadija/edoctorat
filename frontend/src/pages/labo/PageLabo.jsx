import Stack from '@mui/material/Stack';

import EnTetePage from '../personnel/EnTetePage';

export default function PageLabo({ children, ...enTete }) {
  return (
    <Stack spacing={{ xs: 2, md: 3 }}>
      <EnTetePage espace="Espace directeur de laboratoire" {...enTete} />
      {children}
    </Stack>
  );
}
