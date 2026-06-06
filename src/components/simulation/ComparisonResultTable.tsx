import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface ComparisonResultTableProps {
  result: {
    comparison_matrix: Array<any>;
  };
}

const ComparisonResultTable: React.FC<ComparisonResultTableProps> = ({ result }) => {
  if (!result || !result.comparison_matrix || result.comparison_matrix.length === 0) {
    return null;
  }

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel.toLowerCase()) {
    case 'critical':
      return 'bg-red-500/20 text-red-500 border-red-500/30';
    case 'high':
      return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
    case 'medium':
      return 'bg-[hsl(80,70%,54%)]/20 text-[hsl(80,70%,54%)] border-[hsl(80,70%,54%)]/30';
    default:
      return 'bg-green-500/20 text-green-500 border-green-500/30';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const scenarios = Object.keys(result.comparison_matrix[0] || {}).filter((key) => key.startsWith('delay_'));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Comparison Result</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Machine</TableHead>
              {scenarios.map((scenario) => (
                <TableHead key={scenario}>{scenario.replace('delay_', '').replace('_days', ' Days')}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.comparison_matrix.map((row, index) => (
              <TableRow key={index}>
                <TableCell>{row.product_id}</TableCell>
                {scenarios.map((scenario) => (
                  <TableCell key={scenario}>
                    {row[scenario] ? (
                      <div>
                        <div>Cost: {formatCurrency(row[scenario].total_cost)}</div>
                        <div>Risk: <Badge className={getRiskColor(row[scenario].risk_level)}>{row[scenario].risk_level}</Badge></div>
                        <div>Probability: {row[scenario].predicted_probability}%</div>
                      </div>
                    ) : (
                      'N/A'
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default ComparisonResultTable;
