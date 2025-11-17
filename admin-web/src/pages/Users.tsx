import { Typography, Box, Card, CardContent } from '@mui/material';

export default function Users() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Users Management
      </Typography>
      <Card>
        <CardContent>
          <Typography color="text.secondary">
            User list and management tools will be displayed here...
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
