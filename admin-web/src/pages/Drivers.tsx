import { Typography, Box, Card, CardContent } from '@mui/material';

export default function Drivers() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Drivers Management
      </Typography>
      <Card>
        <CardContent>
          <Typography color="text.secondary">
            Driver list and verification system will be displayed here...
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
