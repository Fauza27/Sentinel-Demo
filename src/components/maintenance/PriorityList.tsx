import React from 'react';
import PriorityCard from './PriorityCard';
import { type PriorityQueueItem } from '@/services/api/prioritization';

type Props = { items: PriorityQueueItem[] };

export default function PriorityList({ items }: Props) {
  return (
    <div className="space-y-3">
      {items.map((it) => (
        <PriorityCard key={`${it.product_id}-${it.rank}`} item={it} />
      ))}
    </div>
  );
}
