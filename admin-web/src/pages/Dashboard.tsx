import { Grid, Card, CardContent, Typography, Box } from '@mui/material';
import {
  People,
  DirectionsCar,
  LocalTaxi,
  AttachMoney
} from '@mui/icons-material';

export default function Dashboard() {
  // TODO: Fetch real data from API
  const stats = [
    { title: 'Total Users', value: '1,234', icon: <People />, color: '#1976d2' },
    { title: 'Active Drivers', value: '89', icon: <DirectionsCar />, color: '#2e7d32' },
    { title: 'Rides Today', value: '456', icon: <LocalTaxi />, color: '#ed6c02' },
    { title: 'Revenue Today', value: '$3,456', icon: <AttachMoney />, color: '#9c27b0' }
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      <Grid container spacing={3}>
        {stats.map((stat) => (
          <Grid item xs={12} sm={6} md={3} key={stat.title}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box
                    sx={{
                      backgroundColor: stat.color,
                      color: 'white',
                      p: 1,
                      borderRadius: 1,
                      mr: 2
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Typography variant="h6" color="text.secondary">
                    {stat.title}
                  </Typography>
                </Box>
                <Typography variant="h4">{stat.value}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Recent Activity
        </Typography>
        <Card>
          <CardContent>
            <Typography color="text.secondary">
              Activity feed will be displayed here...
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
