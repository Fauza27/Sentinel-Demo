import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, TrendingUp, Zap, BarChart3, History, Activity, CalendarDays } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useSimulation } from '@/hooks/useSimulation';
import { useDigitalTwin } from '@/hooks/useDigitalTwin';
import { MultiSelect } from '@/components/ui/multi-select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import type { SimulationRequest, CompareScenarioRequest } from '@/services/api/simulationService';
import ComparisonResultTable from '@/components/simulation/ComparisonResultTable';
import { MachineSelector } from '@/components/simulation/MachineSelector';

interface SimulationFormData {
  productId: string;
  delayDays: number | string;
}

const SimulationPage: React.FC = () => {
  const navigate = useNavigate();

  const {
    simulationResult,
    comparisonResult,
    isSimulating,
    simulationError,
    runSimulation,
    compareMultipleScenarios,
    clearSimulation,
    simulationHistory,
    isLoadingHistory,
    historyError,
  } = useSimulation({ page: 1, limit: 70 });

  const HistoryTable = () => {
    const allHistory = simulationHistory || [];

    return (
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <div className="min-w-full inline-block align-middle">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-2 sm:px-4">Timestamp</th>
                <th className="text-left py-3 px-2 sm:px-4">Machine</th>
                <th className="text-left py-3 px-2 sm:px-4">Delay (Days)</th>
                <th className="text-left py-3 px-2 sm:px-4">Cost Increase</th>
                <th className="text-left py-3 px-2 sm:px-4">Risk Level</th>
                <th className="text-left py-3 px-2 sm:px-4">Recommendation</th>
              </tr>
            </thead>
            <tbody>
              {allHistory.length > 0 ? (
                allHistory.map((history) => (
                  <tr key={history.id} className="border-b hover:bg-muted/50">
                    <td className="py-3 px-2 sm:px-4 text-xs sm:text-sm">{new Date(history.created_at).toLocaleString()}</td>
                    <td className="py-3 px-2 sm:px-4 font-mono text-xs sm:text-sm">{history.product_id}</td>
                    <td className="py-3 px-2 sm:px-4 text-xs sm:text-sm">{history.delay_days}</td>
                    <td className="py-3 px-2 sm:px-4 text-xs sm:text-sm text-destructive">
                      {history.cost_increase > 0 ? `+${formatCurrency(history.cost_increase)}` : formatCurrency(0)}
                    </td>
                    <td className="py-3 px-2 sm:px-4">
                      <Badge className={`text-xs px-1 py-0 sm:px-2 sm:py-1 ${getRiskColor(history.risk_level.split(' to ')[1] || history.risk_level.split(' to ')[0])}`}>
                        <span className="hidden sm:inline">{history.risk_level}</span>
                        <span className="sm:hidden">{history.risk_level.split(' to ')[1]?.charAt(0) || history.risk_level.charAt(0)}</span>
                      </Badge>
                    </td>
                    <td className="py-3 px-2 sm:px-4 text-xs sm:text-sm max-w-[150px] sm:max-w-none truncate">{history.recommendation}</td>
                  </tr>
                ))
              ) : (
                <tr className="border-b">
                  <td className="py-3 px-2 sm:px-4 text-xs sm:text-sm text-muted-foreground" colSpan={6}>
                    No simulation history available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const { machines, isLoading: isMachinesLoading } = useDigitalTwin({ limit: 70 });

  const machineOptions = machines.map((machine) => ({
    id: machine.product_id,
    name: `${machine.product_id}`,
    type: machine.type,
    status: machine.alert_level || 'Running',
    health_score: machine.overall_health / 100,
  }));

  const [formData, setFormData] = useState<SimulationFormData>({
    productId: '',
    delayDays: '',
  });

  const [selectedMachines, setSelectedMachines] = useState<string[]>([]);
  const [multiMachineDelayDays, setMultiMachineDelayDays] = useState<number | string>('');

  const handleMachineSelectionChange = (selected: string[]) => {
    setSelectedMachines(selected);
  };

  const handleSingleSimulate = async () => {
    if (!formData.productId || formData.delayDays === '' || formData.delayDays === null) return;

    try {
      const currentMetrics = {
        probability: 0.685,
        health_score: 0.653,
        rul: 245
      };

      const request: SimulationRequest = {
        product_id: formData.productId,
        delay_days: parseInt(formData.delayDays.toString()),
        current_metrics: currentMetrics,
      };

      await runSimulation(request);
    } catch (err) {
      console.error('Simulation failed:', err);
    }
  };

  const handleCompare = async () => {
    if (selectedMachines.length === 0 || multiMachineDelayDays === '') return;

    const delayDays = parseInt(multiMachineDelayDays.toString());
    if (isNaN(delayDays) || delayDays < 0 || delayDays > 30) {
      alert('Please enter a valid delay day between 0 and 30.');
      return;
    }

    const scenarios = selectedMachines.map((productId) => ({
      product_id: productId,
      delay_days: delayDays,
      current_metrics: {},
    }));

    const request: CompareScenarioRequest = { scenarios };

    try {
      await compareMultipleScenarios(request);
    } catch (err) {
      console.error('Comparison failed:', err);
    }
  };

  const getRiskColor = (riskLevel: string) => {
    if (!riskLevel) return 'bg-gray-100 text-gray-800 border-gray-200';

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

  // Data chart for single simulation
  const chartData = simulationResult?.comparison_scenarios ?
    simulationResult.comparison_scenarios.map((scenario) => ({
      name: scenario.scenario,
      cost: scenario.total_cost,
      risk: scenario.risk_level
    })) : [];

  return (
    <div className="container mx-auto p-6 animate-in fade-in-0 duration-500 max-w-7xl">
      <div className="space-y-6 max-w-full overflow-hidden">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className='text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent'>
            Simulation
            </h1>
            <p className='text-muted-foreground mt-2'>
            Analyze the impact of delaying maintenance activities
            </p>
          </div>
        </div>

        <Tabs defaultValue="single" className="space-y-4 animate-in slide-in-from-bottom-4 duration-700 delay-200">
          <TabsList>
            <TabsTrigger value="single">Single Simulation</TabsTrigger>
            <TabsTrigger value="multi">Multi-machine Comparison</TabsTrigger>
          </TabsList>

          <TabsContent value="single" className="space-y-6 animate-in fade-in-0 duration-500">
            <Card className="glass-card cursor-default transition-all duration-200 hover:shadow-lg border-gray-500/50 animate-fade-in">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                Simulation Input (Single Machine)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 items-start">
                  <MachineSelector
                    value={formData.productId}
                    onChange={(value) => setFormData((prev) => ({ ...prev, productId: value }))}
                    machines={machineOptions}
                    isLoading={isMachinesLoading}
                  />
                  <div className="space-y-2">
                    <Label htmlFor="delay" className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                    Delay (days)
                    </Label>
                    <div className="relative">
                      <Input
                        id="delay"
                        type="number"
                        min="0"
                        max="30"
                        value={formData.delayDays}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '' || (parseInt(value) >= 0 && parseInt(value) <= 30)) {
                            setFormData((prev) => ({ ...prev, delayDays: value }));
                          }
                        }}
                        placeholder="Enter number of days"
                        className="h-auto min-h-[2.5rem] pr-8 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield]"
                        required
                      />
                      <div className="absolute right-1 top-1/2 -translate-y-1/2 flex flex-col">
                        <button
                          type="button"
                          onClick={() => {
                            const current = parseInt(formData.delayDays.toString()) || 0;
                            if (current < 30) setFormData((prev) => ({ ...prev, delayDays: current + 1 }));
                          }}
                          className="h-4 w-6 flex items-center justify-center text-xs bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-t border border-purple-300 transition-colors"
                        >
                        ▲
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const current = parseInt(formData.delayDays.toString()) || 0;
                            if (current > 0) setFormData((prev) => ({ ...prev, delayDays: current - 1 }));
                          }}
                          className="h-4 w-6 flex items-center justify-center text-xs bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-b border border-purple-300 border-t-0 transition-colors"
                        >
                        ▼
                        </button>
                      </div>
                    </div>
                    {formData.delayDays === '' && (
                      <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <span className="inline-block w-1 h-1 bg-destructive rounded-full"></span>
                    This field is required
                      </p>
                    )}
                  </div>
                </div>

                {simulationError && (
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
                    {simulationError}
                  </div>
                )}

                <Button
                  onClick={handleSingleSimulate}
                  disabled={isSimulating || !formData.productId || formData.delayDays === '' || formData.delayDays === null}
                  className="w-full"
                >
                  {isSimulating ? 'Running Simulation...' : 'Run Simulation'}
                </Button>
              </CardContent>
            </Card>

            {simulationResult ? (
              <div className="space-y-6">
                {/* Status Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Current Status */}
                  <Card className="cursor-default transition-all duration-200 hover:shadow-lg border-gray-500/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Activity className="h-5 w-5 text-primary" />
                      Current Status
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span>Failure Probability</span>
                        <span className="font-semibold">{Math.min(100, ((simulationResult.probability || simulationResult.current_state?.probability || 0) * 100)).toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Health Score</span>
                        <span className="font-semibold">{((simulationResult.health_score || simulationResult.current_state?.health_score || 0) * 100).toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Remaining Useful Life</span>
                        <span className="font-semibold">{simulationResult.remaining_useful_life || simulationResult.current_state?.remaining_useful_life || 0}h</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Production Output</span>
                        <span className="font-semibold">{((simulationResult.current_state?.production_output || 0) * 100).toFixed(0)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Maintenance Cost</span>
                        <span className="font-semibold">{formatCurrency(simulationResult.current_state?.estimated_maintenance_cost || 0)}</span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Prediction After Delay */}
                  <Card className="cursor-default transition-all duration-200 hover:shadow-lg border-gray-500/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                      Prediction After {simulationResult.simulation_input?.delay_days || 0} Days
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span>Failure Probability</span>
                        <span className="font-semibold text-destructive">{Math.min(100, ((simulationResult.predicted_state_after_delay?.probability || 0) * 100)).toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Health Score</span>
                        <span className="font-semibold text-destructive">{((simulationResult.predicted_state_after_delay?.health_score || 0) * 100).toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Remaining Useful Life</span>
                        <span className="font-semibold text-destructive">{simulationResult.predicted_state_after_delay?.remaining_useful_life || 0}h</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Production Output</span>
                        <span className="font-semibold text-destructive">{((simulationResult.predicted_state_after_delay?.production_output || 0) * 100).toFixed(0)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Maintenance Cost</span>
                        <span className="font-semibold text-destructive">{formatCurrency(simulationResult.predicted_state_after_delay?.estimated_maintenance_cost || 0)}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Cost Impact Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <Card className="cursor-default transition-all duration-200 hover:shadow-lg border-gray-500/50">
                    <CardContent className="text-center">
                      <div className="text-lg font-bold text-destructive">
                      +{formatCurrency(simulationResult.cost_impact?.cost_increase || 0)}
                      </div>
                      <div className="text-sm text-destructive">+{simulationResult.cost_impact?.cost_increase_percentage || 0}%</div>
                      <div className="text-sm text-muted-foreground mt-1">Cost Increase</div>
                    </CardContent>
                  </Card>

                  <Card className="cursor-default transition-all duration-200 hover:shadow-lg border-gray-500/50">
                    <CardContent className="text-center">
                      <div className="text-lg font-bold text-destructive">
                        {formatCurrency(simulationResult.cost_impact?.production_loss || 0)}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">Production Loss</div>
                      <div className="text-xs text-muted-foreground">Lost revenue</div>
                    </CardContent>
                  </Card>

                  <Card className="cursor-default transition-all duration-200 hover:shadow-lg border-gray-500/50">
                    <CardContent className="text-center">
                      <div className="text-lg font-bold text-destructive">
                        {formatCurrency(simulationResult.cost_impact?.total_additional_cost || 0)}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">Total Additional Cost</div>
                      <div className="text-xs text-muted-foreground">Total impact</div>
                    </CardContent>
                  </Card>

                  <Card className="cursor-default transition-all duration-200 hover:shadow-lg border-gray-500/50">
                    <CardContent className="text-center">
                      <div className="text-lg font-bold text-destructive">
                        {formatCurrency(simulationResult.cost_impact?.delayed_maintenance_cost || 0)}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">Maintenance Cost</div>
                      <div className="text-xs text-muted-foreground">After delay</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Scenario Comparison */}
                <Card className="cursor-default transition-all duration-200 hover:shadow-lg border-gray-500/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-primary" />
                    Scenario Comparison
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 mb-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis tickFormatter={(value) => new Intl.NumberFormat('id-ID').format(Number(value))} width={100} padding={{ left: 10 }} />
                          <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                          <Bar dataKey="cost" fill='hsl(271 76% 62%)' />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {chartData.map((scenario, index) => (
                        <Card key={index} className="p-3 border">
                          <CardContent className="text-center">
                            <div className="text-center">
                              <div className="font-semibold text-sm">{scenario.name}</div>
                              <div className="text-xs text-muted-foreground mt-1">
                              Cost: {formatCurrency(scenario.cost)}
                              </div>
                              <Badge className={`text-xs mt-1 ${getRiskColor(scenario.risk)}`}>
                                {scenario.risk}
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Recommendation */}
                <Card className="cursor-default transition-all duration-200 hover:shadow-lg border-gray-500/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="h-5 w-5 text-primary" />
                    Recommendation
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="p-4 bg-destructive/10 border-l-4 border-destructive rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={`${getRiskColor(simulationResult.recommendation?.priority_level || 'Medium')} text-xs px-2 py-1`}>
                          Priority {simulationResult.recommendation?.priority_level || 'Medium'}
                          </Badge>
                        </div>
                        <h3 className="font-semibold text-lg mb-2">{simulationResult.recommendation?.action || 'Schedule maintenance'}</h3>
                        <p className="text-muted-foreground text-sm mb-4">
                          {simulationResult.recommendation?.reason || 'Maintenance delay will increase costs and risks.'}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <Button
                            className="bg-destructive hover:bg-destructive/90"
                            onClick={() => navigate('/maintenance-tickets')}
                          >
                          Schedule Maintenance Now
                          </Button>
                          <Button variant="outline" onClick={() => {
                            setFormData({ productId: '', delayDays: '' });
                            clearSimulation();
                          }}>
                          Run Another Simulation
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : isSimulating ? (
              <div className="space-y-6">
                {/* Loading Status Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card className="cursor-default border-gray-500/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <div className="h-5 w-5 bg-muted/50 rounded animate-pulse"></div>
                        <div className="h-4 w-32 bg-muted/50 rounded animate-pulse"></div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex justify-between">
                          <div className="h-4 w-24 bg-muted/50 rounded animate-pulse"></div>
                          <div className="h-4 w-16 bg-muted/50 rounded animate-pulse"></div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                  <Card className="cursor-default border-gray-500/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2 text-destructive">
                        <div className="h-5 w-5 bg-muted/50 rounded animate-pulse"></div>
                        <div className="h-4 w-40 bg-muted/50 rounded animate-pulse"></div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex justify-between">
                          <div className="h-4 w-24 bg-muted/50 rounded animate-pulse"></div>
                          <div className="h-4 w-16 bg-muted/50 rounded animate-pulse"></div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>

                {/* Loading Cost Impact Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  {[...Array(4)].map((_, i) => (
                    <Card key={i} className="cursor-default border-gray-500/50">
                      <CardContent className="text-center p-4">
                        <div className="h-6 w-20 bg-muted/50 rounded animate-pulse mx-auto mb-2"></div>
                        <div className="h-4 w-16 bg-muted/50 rounded animate-pulse mx-auto mb-1"></div>
                        <div className="h-3 w-12 bg-muted/50 rounded animate-pulse mx-auto"></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Loading Chart */}
                <Card className="cursor-default border-gray-500/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="h-5 w-5 bg-muted/50 rounded animate-pulse"></div>
                      <div className="h-5 w-32 bg-muted/50 rounded animate-pulse"></div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 bg-muted/50 rounded animate-pulse mb-4"></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {[...Array(4)].map((_, i) => (
                        <Card key={i} className="p-3 border">
                          <CardContent className="text-center">
                            <div className="h-4 w-16 bg-muted/50 rounded animate-pulse mx-auto mb-2"></div>
                            <div className="h-3 w-20 bg-muted/50 rounded animate-pulse mx-auto mb-1"></div>
                            <div className="h-5 w-12 bg-muted/50 rounded animate-pulse mx-auto"></div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Loading Recommendation */}
                <Card className="cursor-default border-gray-500/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="h-5 w-5 bg-muted/50 rounded animate-pulse"></div>
                      <div className="h-5 w-28 bg-muted/50 rounded animate-pulse"></div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="p-4 bg-muted/50 border-l-4 border-gray-600 rounded-lg">
                      <div className="h-6 w-24 bg-muted/50 rounded animate-pulse mb-2"></div>
                      <div className="h-6 w-48 bg-muted/50 rounded animate-pulse mb-4"></div>
                      <div className="h-4 w-full bg-muted/50 rounded animate-pulse mb-4"></div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <div className="h-10 w-40 bg-muted/50 rounded animate-pulse"></div>
                        <div className="h-10 w-36 bg-muted/50 rounded animate-pulse"></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : null}
          </TabsContent>

          <TabsContent value="multi" className="space-y-6 animate-in fade-in-0 duration-500">
            <Card className="glass-card cursor-default transition-all duration-200 hover:shadow-lg border-gray-500/50 animate-fade-in">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                Simulation Input (Multi Machine)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="machines" className="flex items-center gap-2">
                      <Activity className="h-4 w-4" />
                    Select Machines
                    </Label>
                    <MultiSelect
                      options={isMachinesLoading ? [] : machineOptions.map((m) => ({ label: m.name, value: m.id }))}
                      onValueChange={handleMachineSelectionChange}
                      value={selectedMachines}
                      placeholder={isMachinesLoading ? 'Loading machines...' : 'Select machines to compare'}
                      variant="tag"
                      className="w-full"
                      disabled={isMachinesLoading}
                    />
                    {isMachinesLoading && (
                      <div className="flex flex-wrap gap-2">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className="h-6 w-24 bg-muted/50 rounded animate-pulse"></div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="delay-multi" className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                    Delay (days)
                    </Label>
                    <div className="relative">
                      <Input
                        id="delay-multi"
                        type="number"
                        min="0"
                        max="30"
                        value={multiMachineDelayDays}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '' || (parseInt(value) >= 0 && parseInt(value) <= 30)) {
                            setMultiMachineDelayDays(value);
                          }
                        }}
                        placeholder="Enter number of days"
                        className="h-auto min-h-[2.5rem] pr-8 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield]"
                        required
                      />
                      <div className="absolute right-1 top-1/2 -translate-y-1/2 flex flex-col">
                        <button
                          type="button"
                          onClick={() => {
                            const current = parseInt(multiMachineDelayDays.toString()) || 0;
                            if (current < 30) setMultiMachineDelayDays(current + 1);
                          }}
                          className="h-4 w-6 flex items-center justify-center text-xs bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-t border border-purple-300 transition-colors"
                        >
                        ▲
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const current = parseInt(multiMachineDelayDays.toString()) || 0;
                            if (current > 0) setMultiMachineDelayDays(current - 1);
                          }}
                          className="h-4 w-6 flex items-center justify-center text-xs bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-b border border-purple-300 border-t-0 transition-colors"
                        >
                        ▼
                        </button>
                      </div>
                    </div>
                    {multiMachineDelayDays === '' && (
                      <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <span className="inline-block w-1 h-1 bg-destructive rounded-full"></span>
                    This field is required
                      </p>
                    )}
                  </div>
                </div>

                {simulationError && (
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
                    {simulationError}
                  </div>
                )}

                <Button
                  onClick={handleCompare}
                  disabled={isSimulating || selectedMachines.length === 0 || multiMachineDelayDays === '' || multiMachineDelayDays === null}
                  className="w-full"
                >
                  {isSimulating ? 'Running Comparison...' : 'Compare Scenarios'}
                </Button>
              </CardContent>
            </Card>

            {comparisonResult ? (
              <ComparisonResultTable result={comparisonResult} />
            ) : isSimulating ? (
              <Card className="cursor-default border-gray-500/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="h-5 w-5 bg-muted/50 rounded animate-pulse"></div>
                    <div className="h-5 w-40 bg-muted/50 rounded animate-pulse"></div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="flex justify-between p-3 border rounded">
                        <div className="h-4 w-24 bg-muted/50 rounded animate-pulse"></div>
                        <div className="h-4 w-16 bg-muted/50 rounded animate-pulse"></div>
                        <div className="h-4 w-20 bg-muted/50 rounded animate-pulse"></div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </TabsContent>
        </Tabs>

        {/* Simulation History */}
        <Card className="glass-card cursor-default transition-all duration-200 hover:shadow-lg border-gray-500/50 animate-fade-in">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              Simulation History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingHistory ? (
              <div className="overflow-x-auto -mx-4 sm:mx-0">
                <div className="min-w-full inline-block align-middle">
                  <table className="w-full min-w-[600px] text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-2 sm:px-4">Timestamp</th>
                        <th className="text-left py-3 px-2 sm:px-4">Machine</th>
                        <th className="text-left py-3 px-2 sm:px-4">Delay (Days)</th>
                        <th className="text-left py-3 px-2 sm:px-4">Cost Increase</th>
                        <th className="text-left py-3 px-2 sm:px-4">Risk Level</th>
                        <th className="text-left py-3 px-2 sm:px-4">Recommendation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...Array(5)].map((_, i) => (
                        <tr key={i} className="border-b">
                          <td className="py-3 px-2 sm:px-4"><div className="h-4 w-24 sm:w-32 bg-muted/50 rounded animate-pulse"></div></td>
                          <td className="py-3 px-2 sm:px-4"><div className="h-4 w-16 sm:w-20 bg-muted/50 rounded animate-pulse"></div></td>
                          <td className="py-3 px-2 sm:px-4"><div className="h-4 w-8 sm:w-12 bg-muted/50 rounded animate-pulse"></div></td>
                          <td className="py-3 px-2 sm:px-4"><div className="h-4 w-20 sm:w-24 bg-muted/50 rounded animate-pulse"></div></td>
                          <td className="py-3 px-2 sm:px-4"><div className="h-5 w-8 sm:w-16 bg-muted/50 rounded animate-pulse"></div></td>
                          <td className="py-3 px-2 sm:px-4"><div className="h-4 w-24 sm:w-36 bg-muted/50 rounded animate-pulse"></div></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : historyError ? (
              <div className="text-center py-4 text-destructive">
                Error loading history: {historyError}
              </div>
            ) : (
              <>
                <HistoryTable />
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SimulationPage;
