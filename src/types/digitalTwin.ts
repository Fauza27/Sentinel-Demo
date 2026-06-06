export type MachineType = 'L' | 'M' | 'H';

export type AlertLevel = 'Critical' | 'Warning' | null;

export type PartStatus = 'Normal' | 'Warning' | 'Critical';

export interface PartStatusSummary {
  critical_parts: number;
  warning_parts: number;
  normal_parts: number;
}

export interface MachineListItem {
  product_id: string;
  type: MachineType;
  overall_health: number;
  alert_level: AlertLevel;
  probability: number;
  status_summary: PartStatusSummary;
  thumbnail_color: string;
  last_updated: string;
}

export interface SensorData {
  temperature?: number;
  rpm?: number;
  torque?: number;
  tool_wear?: number;
  power?: number;
  [key: string]: number | undefined;
}

export interface PartData {
  part_name: string;
  health_percentage: number;
  status: PartStatus;
  color: string;
  sensor_data: SensorData;
  issues: string[];
}

export interface PredictedFailure {
  type: string;
  probability: number;
  affected_parts: string[];
}

export interface MachineDetailData {
  product_id: string;
  machine_type: MachineType;
  overall_health: number;
  remaining_useful_life: number;
  parts: PartData[];
  predicted_failure: PredictedFailure | null;
  timestamp: string;
}


export interface MachineListResponse {
  status: 'success' | 'fail';
  data: {
    machines: MachineListItem[];
    total_machines: number;
  };
}

export interface MachineDetailResponse {
  status: 'success' | 'fail';
  data: MachineDetailData;
}


export interface MachineFilterState {
  machineType: MachineType[] | null;
  alertLevel: ('Critical' | 'Warning' | 'Normal')[] | null;
  searchQuery?: string;
}

export type SortByOption = 'health_score' | 'probability';
export type SortOrderOption = 'asc' | 'desc';


export interface MachineSortState {
  sortBy: SortByOption;
  sortOrder: SortOrderOption;
}

export type CameraPosition = [number, number, number];

export interface ViewerState {
  selectedPart: string | null;
  isLoading: boolean;
  cameraPosition: CameraPosition;
  zoomLevel: number;
}

export interface MachineCardProps {
  machine: MachineListItem;
  onClick: (productId: string) => void;
}

export interface MachineFiltersProps {
  filters: MachineFilterState;
  onFilterChange: (filters: MachineFilterState) => void;
}

export interface MachineSortOptionsProps {
  sortBy: SortByOption;
  sortOrder: SortOrderOption;
  onSortChange: (sortBy: SortByOption, sortOrder: SortOrderOption) => void;
}

export interface ThreeDViewerProps {
  machineData: MachineDetailData;
  selectedPart: string | null;
  onPartSelect: (partName: string | null) => void;
  isLoading: boolean;
}

export interface MachineCanvasProps {
  children: React.ReactNode;
}

export interface MachineModelProps {
  parts: PartData[];
  selectedPart: string | null;
  onPartClick: (partName: string) => void;
}

export interface MachinePartProps {
  part: PartData;
  isSelected: boolean;
  onClick: () => void;
}

export interface PartStatusPanelProps {
  parts: PartData[];
  selectedPart: string | null;
  onPartSelect: (partName: string) => void;
  isLoading?: boolean;
}

export interface PartStatusCardProps {
  part: PartData;
  isSelected: boolean;
  onClick: () => void;
}

export interface MachineMetricsPanelProps {
  overallHealth: number;
  probability: number;
  remainingUsefulLife?: number;
}

export interface PredictedFailurePanelProps {
  prediction: PredictedFailure | null;
}

export interface MachineGridProps {
  machines: MachineListItem[];
  onMachineClick: (productId: string) => void;
  isLoading?: boolean;
}

export interface UseMachineListReturn {
  machines: MachineListItem[];
  isLoading: boolean;
  error: Error | null;
  filters: MachineFilterState;
  setFilters: (filters: MachineFilterState) => void;
  sortBy: SortByOption;
  sortOrder: SortOrderOption;
  setSorting: (sortBy: SortByOption, sortOrder: SortOrderOption) => void;
  refetch: () => void;
}

export interface UseMachineDetailReturn {
  machineData: MachineDetailData | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export interface Use3DControlsReturn {
  cameraPosition: CameraPosition;
  setCameraPosition: (pos: CameraPosition) => void;
  resetCamera: () => void;
  zoomLevel: number;
  setZoomLevel: (level: number) => void;
}

export interface ViewerControlsProps {
  onResetView: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export interface MachineListViewProps {
  machines: MachineListItem[];
  isLoading: boolean;
  filters: MachineFilterState;
  sortOptions: MachineSortState;
  onFilterChange: (filters: MachineFilterState) => void;
  onSortChange: (sort: MachineSortState) => void;
  onMachineClick: (productId: string) => void;
}

export type MachinePart = PartData;

export type Machine3DData = MachineDetailData;

export type Machine3DDataResponse = MachineDetailResponse;

export interface TimelinePartData {
  part_name: string;
  health_percentage: number;
  color: string;
}

export interface TimelineDataPoint {
  timestamp: string;
  overall_health: number;
  parts: TimelinePartData[];
}

export interface TimelineResponse {
  status: 'success' | 'fail';
  data: {
    product_id: string;
    timeline: TimelineDataPoint[];
  };
}

export interface TimelineState {
  timeline: TimelineDataPoint[];
  currentIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  error: Error | null;
}

export interface TimelineSliderProps {
  timeline: TimelineDataPoint[];
  currentIndex: number;
  isPlaying: boolean;
  onIndexChange: (index: number) => void;
  onPlayPause: () => void;
}

export interface TrendDataPoint {
  timestamp: string;
  overall_health: number;
  parts?: {
    [partName: string]: number;
  };
}

export interface HealthTrendChartProps {
  data: TrendDataPoint[];
  height?: number;
  showLegend?: boolean;
}

export interface UseTimelineReturn {
  timeline: TimelineDataPoint[];
  currentIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  error: Error | null;
  setCurrentIndex: (index: number) => void;
  togglePlayPause: () => void;
  currentDataPoint: TimelineDataPoint | null;
}

export interface SparePart {
  name: string;
  quantity: number;
  unit_cost?: number;
}

export interface PartTrendDataPoint {
  timestamp: string;
  health: number;
}

export interface PartDetailData extends PartData {
  spare_parts_needed: SparePart[];
  estimated_repair_cost: number;
  root_cause: string | null;
  trend_7_days: PartTrendDataPoint[];
}

export interface PopupPosition {
  x: number;
  y: number;
}

export interface PartDetailPopupProps {
  part: PartDetailData | null;
  position: PopupPosition;
  onClose: () => void;
  isVisible: boolean;
}

export interface MachineListItem {
  product_id: string;
  type: 'L' | 'M' | 'H';
  overall_health: number;
  alert_level: 'Critical' | 'Warning' | null;
  probability: number;
  status_summary: {
    critical_parts: number;
    warning_parts: number;
    normal_parts: number;
  };
  thumbnail_color: string;
  last_updated: string;
}
