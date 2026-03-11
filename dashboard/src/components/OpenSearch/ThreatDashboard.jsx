import React, { useEffect, useState } from 'react';
import { getTelemetry } from '../../services/api';
import { 
  Box, Card, CardContent, Typography, Grid, Chip, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper 
} from '@mui/material';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

// Proxy query via Python FastAPI to avoid CORS payload blocking
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#a28bfe'];

const ThreatDashboard = () => {
  const [telemetry, setTelemetry] = useState([]);
  const [stats, setStats] = useState({ total: 0, malicious: 0, benign: 0 });

  const fetchTelemetry = async () => {
    try {
      const query = {
        size: 50,
        sort: [{ timestamp: { order: "desc" } }]
      };
      
      const resData = await getTelemetry(query);
      if (resData && resData.hits) {
        const hits = resData.hits.hits.map(h => h._source);
        setTelemetry(hits);
        
        // Calculate Stats
        const total = hits.length;
        const malicious = hits.filter(h => h.verdict === 'MALICIOUS').length;
        setStats({ total, malicious, benign: total - malicious });
      }
    } catch (err) {
      console.error("Failed to fetch OpenSearch telemetry", err);
    }
  };

  useEffect(() => {
    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 3000); // Live refresh every 3s
    return () => clearInterval(interval);
  }, []);

  // Prepare chart data
  const familyCount = telemetry.reduce((acc, curr) => {
    acc[curr.aiFamily] = (acc[curr.aiFamily] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.keys(familyCount).map(k => ({ name: k, value: familyCount[k] }));

  return (
    <Box sx={{ p: 4, bgcolor: '#0f172a', minHeight: '100vh', color: '#fff' }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>
        🛡️ Enterprise AI Security & Threat Analytics
      </Typography>

      <Grid container spacing={4} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: '#1e293b', color: '#fff' }}>
            <CardContent>
              <Typography variant="h6" color="text.secondary" sx={{ color: '#94a3b8' }}>Total Events Analyzed</Typography>
              <Typography variant="h3">{stats.total}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: '#1e293b', color: '#fff' }}>
            <CardContent>
              <Typography variant="h6" color="text.secondary" sx={{ color: '#ef4444' }}>Malicious Detected</Typography>
              <Typography variant="h3">{stats.malicious}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: '#1e293b', color: '#fff' }}>
            <CardContent>
              <Typography variant="h6" color="text.secondary" sx={{ color: '#22c55e' }}>Suspicious / Allowed</Typography>
              <Typography variant="h3">{stats.benign}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={4} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: '#1e293b', color: '#fff', p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Malware Families Detected</Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} fill="#8884d8" dataKey="value" label>
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: '#1e293b', color: '#fff', p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Recent Machine Threat Scores</Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={telemetry.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="hostName" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                  <Bar dataKey="threatScore" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="h5" sx={{ mb: 2 }}>Real-Time Live Telemetry (OpenSearch)</Typography>
      <TableContainer component={Paper} sx={{ bgcolor: '#1e293b' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ color: '#94a3b8' }}>Timestamp</TableCell>
              <TableCell sx={{ color: '#94a3b8' }}>Endpoint Host</TableCell>
              <TableCell sx={{ color: '#94a3b8' }}>File Hash (SHA256)</TableCell>
              <TableCell sx={{ color: '#94a3b8' }}>AI Family</TableCell>
              <TableCell sx={{ color: '#94a3b8' }}>Entropy</TableCell>
              <TableCell sx={{ color: '#94a3b8' }}>Verdict</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {telemetry.map((row, i) => (
              <TableRow key={i}>
                <TableCell sx={{ color: '#f8fafc' }}>{new Date(row.timestamp).toLocaleTimeString()}</TableCell>
                <TableCell sx={{ color: '#f8fafc' }}>{row.hostName}</TableCell>
                <TableCell sx={{ color: '#f8fafc', fontSize: '0.8rem' }}>{row.fileHash.substring(0, 16)}...</TableCell>
                <TableCell sx={{ color: '#f8fafc' }}>
                  <Chip 
                    label={row.aiFamily} 
                    color={row.aiFamily === 'Benign' ? 'success' : 'error'} 
                    size="small" 
                  />
                </TableCell>
                <TableCell sx={{ color: '#f8fafc' }}>{row.entropy}</TableCell>
                <TableCell sx={{ color: '#f8fafc' }}>
                  <Chip 
                    label={row.verdict} 
                    color={row.verdict === 'MALICIOUS' ? 'error' : row.verdict === 'SUSPICIOUS' ? 'warning' : 'success'} 
                    size="small" 
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default ThreatDashboard;
