import React from 'react';
import { ChevronUp, ChevronDown, Eye, FileText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import EmptyState from './EmptyState';
import { useIsMobile } from '@/hooks/useMobile';
import type { MaintenanceTicket, TicketFilters, PaginationInfo } from '@/types/tickets';

interface TicketListViewProps {
  tickets: MaintenanceTicket[];
  filters: TicketFilters;
  pagination: PaginationInfo;
  loading?: boolean;
  onSort: (field: string) => void;
  onPageChange: (page: number) => void;
  onTicketSelect: (ticket: MaintenanceTicket) => void;
}

interface SortableHeaderProps {
  field: string;
  label: string;
  currentSort: string;
  sortOrder: 'asc' | 'desc';
  onSort: (field: string) => void;
  className?: string;
}

const SortableHeader: React.FC<SortableHeaderProps> = ({
  field,
  label,
  currentSort,
  sortOrder,
  onSort,
  className,
}) => {
  const isActive = currentSort === field;

  return (
    <TableHead
      className={`cursor-pointer select-none hover:bg-muted/70 active:bg-muted transition-all duration-150 ${className || ''}`}
      onClick={() => onSort(field)}
    >
      <div className="flex items-center gap-2">
        <span>{label}</span>
        <div className="flex flex-col">
          <ChevronUp
            className={`h-3 w-3 ${
              isActive && sortOrder === 'asc'
                ? 'text-primary'
                : 'text-muted-foreground/50'
            }`}
          />
          <ChevronDown
            className={`h-3 w-3 -mt-1 ${
              isActive && sortOrder === 'desc'
                ? 'text-primary'
                : 'text-muted-foreground/50'
            }`}
          />
        </div>
      </div>
    </TableHead>
  );
};

interface StatusBadgeProps {
  status: MaintenanceTicket['status'];
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStatusVariant = (status: string) => {
    switch (status) {
    case 'Scheduled':
      return { variant: 'outline' as const, className: 'border-blue-500/30 text-blue-200 bg-blue-950/80 font-semibold whitespace-nowrap' };
    case 'In Progress':
      return { variant: 'outline' as const, className: 'border-yellow-500/30 text-yellow-200 bg-yellow-950/80 font-semibold whitespace-nowrap' };
    case 'Completed':
      return { variant: 'outline' as const, className: 'border-green-500/30 text-green-200 bg-green-950/80 font-semibold whitespace-nowrap' };
    case 'Cancelled':
      return { variant: 'outline' as const, className: 'border-red-500/30 text-red-200 bg-red-950/80 font-semibold whitespace-nowrap' };
    default:
      return { variant: 'outline' as const, className: 'font-semibold whitespace-nowrap' };
    }
  };

  const { variant, className } = getStatusVariant(status);

  return (
    <Badge variant={variant} className={className}>
      {status}
    </Badge>
  );
};

interface MaintenanceTypeBadgeProps {
  type: MaintenanceTicket['maintenance_type'];
}

const MaintenanceTypeBadge: React.FC<MaintenanceTypeBadgeProps> = ({ type }) => {
  const getTypeVariant = (type: string) => {
    switch (type) {
    case 'Emergency':
      return { variant: 'destructive' as const, className: 'font-semibold' };
    case 'Corrective':
      return { variant: 'outline' as const, className: 'border-orange-500/30 text-orange-200 bg-orange-950/80 font-semibold' };
    case 'Preventive':
      return { variant: 'outline' as const, className: 'border-blue-500/30 text-blue-200 bg-blue-950/80 font-semibold' };
    default:
      return { variant: 'secondary' as const, className: 'font-semibold' };
    }
  };

  const { variant, className } = getTypeVariant(type);

  return (
    <Badge variant={variant} className={className}>
      {type}
    </Badge>
  );
};

interface TicketRowProps {
  ticket: MaintenanceTicket;
  onSelect: (ticket: MaintenanceTicket) => void;
}

const TicketRow: React.FC<TicketRowProps> = ({
  ticket,
  onSelect
}) => {
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number | undefined) => {
    if (amount === undefined || amount === null) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDowntime = (hours: number | undefined) => {
    if (hours === undefined || hours === null || hours === 0) return '-';
    return `${hours.toFixed(1)}h`;
  };

  return (
    <TableRow className="hover:bg-muted/50 transition-colors cursor-pointer group">
      <TableCell className="font-medium group-hover:text-primary transition-colors">
        {ticket.ticket_id}
      </TableCell>
      <TableCell>{ticket.product_id}</TableCell>
      <TableCell>{ticket.failure_type}</TableCell>
      <TableCell>
        <MaintenanceTypeBadge type={ticket.maintenance_type} />
      </TableCell>
      <TableCell>
        <StatusBadge status={ticket.status} />
      </TableCell>
      <TableCell>{ticket.technician_assigned}</TableCell>
      <TableCell>{formatDate(ticket.created_at)}</TableCell>
      <TableCell>{formatDate(ticket.actual_end)}</TableCell>
      <TableCell>{formatDowntime(ticket.estimated_duration_hours)}</TableCell>
      <TableCell>{formatCurrency(ticket.estimated_cost)}</TableCell>
      <TableCell>
        <Button
          variant="ghost"
          className="h-8 w-8 p-0 hover:bg-primary/10"
          onClick={() => onSelect(ticket)}
          title="View Details"
        >
          <Eye className="h-4 w-4" />
        </Button>
      </TableCell>
    </TableRow>
  );
};

interface PaginationControlsProps {
  pagination: PaginationInfo;
  onPageChange: (page: number) => void;
}

const PaginationControls: React.FC<PaginationControlsProps> = ({
  pagination,
  onPageChange,
}) => {
  const { current_page, total_pages, total_items, items_per_page, has_next, has_previous } = pagination;
  const isMobile = useIsMobile();

  const startItem = (current_page - 1) * items_per_page + 1;
  const endItem = Math.min(current_page * items_per_page, total_items);

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = isMobile ? 3 : 5;

    if (total_pages <= maxVisible) {
      for (let i = 1; i <= total_pages; i++) {
        pages.push(i);
      }
    } else {
      const start = Math.max(1, current_page - Math.floor(maxVisible / 2));
      const end = Math.min(total_pages, start + maxVisible - 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }

    return pages;
  };

  if (isMobile) {
    return (
      <div className="space-y-3 px-2 py-4">
        <div className="text-sm text-muted-foreground text-center">
          Page {current_page} of {total_pages} ({total_items} total)
        </div>

        <div className="flex items-center justify-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(current_page - 1)}
            disabled={!has_previous}
            className="flex-1 max-w-[80px]"
          >
            Prev
          </Button>

          {getPageNumbers().map((page) => (
            <Button
              key={page}
              variant={page === current_page ? 'default' : 'outline'}
              size="sm"
              onClick={() => onPageChange(page)}
              className="w-10 h-8 p-0"
            >
              {page}
            </Button>
          ))}

          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(current_page + 1)}
            disabled={!has_next}
            className="flex-1 max-w-[80px]"
          >
            Next
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between px-2 py-4">
      <div className="text-sm text-muted-foreground">
        Showing {startItem} to {endItem} of {total_items} results
      </div>

      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(current_page - 1)}
          disabled={!has_previous}
        >
          Previous
        </Button>

        {getPageNumbers().map((page) => (
          <Button
            key={page}
            variant={page === current_page ? 'default' : 'outline'}
            size="sm"
            onClick={() => onPageChange(page)}
            className="w-8 h-8 p-0"
          >
            {page}
          </Button>
        ))}

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(current_page + 1)}
          disabled={!has_next}
        >
          Next
        </Button>
      </div>
    </div>
  );
};

// Mobile Card Component for tickets
interface MobileTicketCardProps {
  ticket: MaintenanceTicket;
  onSelect: (ticket: MaintenanceTicket) => void;
}

const MobileTicketCard: React.FC<MobileTicketCardProps> = ({
  ticket,
  onSelect
}) => {
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number | undefined) => {
    if (amount === undefined || amount === null) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDowntime = (hours: number | undefined) => {
    if (hours === undefined || hours === null || hours === 0) return '-';
    return `${hours.toFixed(1)}h`;
  };

  return (
    <Card className="w-full touch-manipulation hover:shadow-md hover:border-primary/30 transition-all duration-200 cursor-pointer group" onClick={() => onSelect(ticket)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-base font-semibold group-hover:text-primary transition-colors">
              {ticket.ticket_id}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {ticket.product_id} • {ticket.failure_type}
            </p>
          </div>
          <div className="flex gap-2">
            <MaintenanceTypeBadge type={ticket.maintenance_type} />
            <StatusBadge status={ticket.status} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-muted-foreground">Technician</p>
            <p className="font-medium">{ticket.technician_assigned}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Downtime</p>
            <p className="font-medium">{formatDowntime(ticket.estimated_duration_hours)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Created</p>
            <p className="font-medium text-xs">{formatDate(ticket.created_at)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Cost</p>
            <p className="font-medium text-xs">{formatCurrency(ticket.estimated_cost)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Loading skeleton for mobile cards
const MobileTicketCardSkeleton: React.FC = () => (
  <Card className="w-full">
    <CardHeader className="pb-3">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex gap-2">
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-6 w-20" />
          </div>
          <Skeleton className="h-8 w-8" />
        </div>
      </div>
    </CardHeader>
    <CardContent className="pt-0">
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i}>
            <Skeleton className="h-3 w-16 mb-1" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    </CardContent>
  </Card>
);

// Skeleton row for table loading
const SkeletonTableRow: React.FC = () => (
  <TableRow>
    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
    <TableCell><Skeleton className="h-6 w-24" /></TableCell>
    <TableCell><Skeleton className="h-4 w-28" /></TableCell>
    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
    <TableCell><Skeleton className="h-4 w-12" /></TableCell>
    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
  </TableRow>
);

// Enhanced loading component
const LoadingState: React.FC<{ isMobile: boolean }> = ({ isMobile }) => {
  if (isMobile) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <MobileTicketCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket ID</TableHead>
                <TableHead>Product ID</TableHead>
                <TableHead>Failure Type</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Technician</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead>Completed At</TableHead>
                <TableHead>Downtime</TableHead>
                <TableHead>Cost</TableHead>
                <TableHead className="w-[70px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 5 }).map((_, i) => (
                <SkeletonTableRow key={i} />
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export const TicketListView: React.FC<TicketListViewProps> = ({
  tickets,
  filters,
  pagination,
  loading = false,
  onSort,
  onPageChange,
  onTicketSelect,
}) => {
  const isMobile = useIsMobile();

  if (loading) {
    return <LoadingState isMobile={isMobile} />;
  }

  if (tickets.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No Maintenance Tickets Found"
        description="There are no maintenance tickets matching your current filters. Try adjusting your search criteria or create a new ticket."
        action={{
          label: 'Create New Ticket',
          onClick: () => {
            // Handled by parent component via onCreateTicket prop
          }
        }}
      />
    );
  }

  // Mobile view with cards
  if (isMobile) {
    return (
      <div className="space-y-4">
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <MobileTicketCard
              key={ticket.ticket_id}
              ticket={ticket}
              onSelect={onTicketSelect}
            />
          ))}
        </div>

        <PaginationControls
          pagination={pagination}
          onPageChange={onPageChange}
        />
      </div>
    );
  }

  // Desktop view with table
  return (
    <div className="space-y-4">
      <div className="rounded-md border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <SortableHeader
                  field="ticket_id"
                  label="Ticket ID"
                  currentSort={filters.sort_by}
                  sortOrder={filters.sort_order}
                  onSort={onSort}
                />
                <SortableHeader
                  field="product_id"
                  label="Product ID"
                  currentSort={filters.sort_by}
                  sortOrder={filters.sort_order}
                  onSort={onSort}
                />
                <SortableHeader
                  field="failure_type"
                  label="Failure Type"
                  currentSort={filters.sort_by}
                  sortOrder={filters.sort_order}
                  onSort={onSort}
                />
                <SortableHeader
                  field="maintenance_type"
                  label="Type"
                  currentSort={filters.sort_by}
                  sortOrder={filters.sort_order}
                  onSort={onSort}
                />
                <SortableHeader
                  field="status"
                  label="Status"
                  currentSort={filters.sort_by}
                  sortOrder={filters.sort_order}
                  onSort={onSort}
                  className="min-w-[120px]"
                />
                <SortableHeader
                  field="technician_assigned"
                  label="Technician"
                  currentSort={filters.sort_by}
                  sortOrder={filters.sort_order}
                  onSort={onSort}
                />
                <SortableHeader
                  field="created_at"
                  label="Created At"
                  currentSort={filters.sort_by}
                  sortOrder={filters.sort_order}
                  onSort={onSort}
                />
                <SortableHeader
                  field="completed_at"
                  label="Completed At"
                  currentSort={filters.sort_by}
                  sortOrder={filters.sort_order}
                  onSort={onSort}
                />
                <SortableHeader
                  field="downtime_hours"
                  label="Downtime"
                  currentSort={filters.sort_by}
                  sortOrder={filters.sort_order}
                  onSort={onSort}
                />
                <SortableHeader
                  field="maintenance_cost"
                  label="Cost"
                  currentSort={filters.sort_by}
                  sortOrder={filters.sort_order}
                  onSort={onSort}
                />
                <TableHead className="w-[70px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tickets.map((ticket) => (
                <TicketRow
                  key={ticket.ticket_id}
                  ticket={ticket}
                  onSelect={onTicketSelect}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <PaginationControls
        pagination={pagination}
        onPageChange={onPageChange}
      />
    </div>
  );
};

export default TicketListView;