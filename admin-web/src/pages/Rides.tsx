import { Typography, Box, Card, CardContent } from '@mui/material';

export default function Rides() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Rides Management
      </Typography>
      <Card>
        <CardContent>
          <Typography color="text.secondary">
            Real-time ride monitoring and history will be displayed here...
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
